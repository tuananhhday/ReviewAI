#!/usr/bin/env python3
"""
Backfill .ai-log/session.jsonl from Cursor agent transcripts on disk.

Source:
  ~/.cursor/projects/<repo-slug>/agent-transcripts/<conv-id>/*.jsonl

Usage:
  python scripts/log_cursor_transcripts.py --all
  python scripts/log_cursor_transcripts.py --hours 168
  python scripts/log_cursor_transcripts.py --dry-run --all
"""
from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
from datetime import datetime, timezone, timedelta
from pathlib import Path

VN_TZ = timezone(timedelta(hours=7))
USER_QUERY_RE = re.compile(r"<user_query>\s*(.*?)\s*</user_query>", re.DOTALL | re.IGNORECASE)
TIMESTAMP_RE = re.compile(r"<timestamp>\s*(.*?)\s*</timestamp>", re.DOTALL | re.IGNORECASE)

# e.g. Sunday, Jun 14, 2026, 10:04 PM (UTC+7)
TS_FMT = "%A, %b %d, %Y, %I:%M %p (UTC+7)"


def git(cmd: str) -> str:
    try:
        return subprocess.check_output(
            cmd.split(), shell=False, text=True, stderr=subprocess.DEVNULL
        ).strip()
    except Exception:
        return ""


def repo_slug(repo_root: Path) -> str:
    """Cursor project folder slug, e.g. d-Documents-GitHub-C2-App-143."""
    drive = repo_root.drive.rstrip(":").lower()
    parts = [p for p in repo_root.parts if p not in (repo_root.anchor, "/", "\\")]
    if drive:
        return f"{drive}-{'-'.join(parts)}"
    return "-".join(parts)


def find_transcripts_dir(repo_root: Path) -> Path | None:
    env = os.environ.get("CURSOR_TRANSCRIPTS_DIR")
    if env:
        p = Path(env)
        return p if p.exists() else None

    candidates = [
        Path.home() / ".cursor" / "projects" / repo_slug(repo_root) / "agent-transcripts",
        Path.home() / ".cursor" / "projects" / repo_root.name / "agent-transcripts",
    ]
    for c in candidates:
        if c.exists():
            return c
    return None


def parse_timestamp(raw: str) -> str | None:
    raw = raw.strip()
    if not raw:
        return None
    try:
        return datetime.strptime(raw, TS_FMT).replace(tzinfo=VN_TZ).isoformat()
    except ValueError:
        pass
    try:
        return datetime.fromisoformat(raw.replace("Z", "+00:00")).astimezone(VN_TZ).isoformat()
    except ValueError:
        return None


def extract_user_text(block: str) -> tuple[str, str | None]:
    ts_match = TIMESTAMP_RE.search(block)
    ts = parse_timestamp(ts_match.group(1)) if ts_match else None
    q_match = USER_QUERY_RE.search(block)
    if q_match:
        return q_match.group(1).strip(), ts
    # Fallback: plain user message without tags
    text = block.strip()
    if text.startswith("<"):
        return "", ts
    return text[:1000], ts


def load_existing_keys(log_dir: Path) -> tuple[set[str], set[str]]:
    entry_ids: set[str] = set()
    prompt_keys: set[str] = set()
    files = [log_dir / "session.jsonl"]
    archive = log_dir / "archive"
    if archive.exists():
        files.extend(sorted(archive.glob("*.jsonl")))

    for path in files:
        if not path.exists():
            continue
        with open(path, encoding="utf-8-sig") as f:
            for line in f:
                line = line.strip()
                if not line:
                    continue
                try:
                    entry = json.loads(line)
                except json.JSONDecodeError:
                    continue
                eid = entry.get("entry_id", "")
                if eid:
                    entry_ids.add(eid)
                prompt = str(entry.get("prompt", "")).strip()
                if prompt:
                    prompt_keys.add(prompt[:500])
    return entry_ids, prompt_keys


def iter_user_messages(transcripts_dir: Path, cutoff: datetime | None):
    for conv_dir in sorted(transcripts_dir.iterdir()):
        if not conv_dir.is_dir():
            continue
        conv_id = conv_dir.name
        jsonl_files = list(conv_dir.glob("*.jsonl"))
        if not jsonl_files:
            continue
        transcript = jsonl_files[0]
        file_mtime = datetime.fromtimestamp(transcript.stat().st_mtime, tz=VN_TZ)

        msg_index = 0
        seen_in_conv: set[str] = set()

        with open(transcript, encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if not line:
                    continue
                try:
                    row = json.loads(line)
                except json.JSONDecodeError:
                    continue
                if row.get("role") != "user":
                    continue

                content = row.get("message", {}).get("content", [])
                texts: list[str] = []
                if isinstance(content, list):
                    for part in content:
                        if isinstance(part, dict) and part.get("type") == "text":
                            texts.append(str(part.get("text", "")))
                elif isinstance(content, str):
                    texts.append(content)

                for block in texts:
                    prompt, ts = extract_user_text(block)
                    if len(prompt) < 2:
                        continue

                    dedupe_key = prompt[:500]
                    if dedupe_key in seen_in_conv:
                        continue
                    seen_in_conv.add(dedupe_key)

                    if not ts:
                        ts = file_mtime.isoformat()

                    if cutoff:
                        try:
                            ts_dt = datetime.fromisoformat(ts)
                            if ts_dt.tzinfo is None:
                                ts_dt = ts_dt.replace(tzinfo=VN_TZ)
                            if ts_dt < cutoff:
                                continue
                        except ValueError:
                            pass

                    yield {
                        "conv_id": conv_id,
                        "msg_index": msg_index,
                        "timestamp": ts,
                        "text": prompt[:1000],
                    }
                    msg_index += 1


def build_entry(msg: dict, repo: str, branch: str, commit: str, student: str) -> dict:
    return {
        "ts": msg["timestamp"],
        "tool": "cursor",
        "event": "beforeSubmitPrompt",
        "entry_id": f"cursor-{msg['conv_id']}-{msg['msg_index']:04d}",
        "session_id": msg["conv_id"],
        "model": "cursor-agent",
        "repo": repo,
        "branch": branch,
        "commit": commit,
        "student": student,
        "prompt": msg["text"],
        "response_summary": "",
        "backfill": True,
        "transcript_path": "",
    }


def main() -> None:
    if sys.platform == "win32":
        try:
            sys.stdout.reconfigure(encoding="utf-8", errors="replace")
            sys.stderr.reconfigure(encoding="utf-8", errors="replace")
        except Exception:
            pass

    parser = argparse.ArgumentParser(
        description="Backfill AI logs from Cursor agent transcripts."
    )
    parser.add_argument("--hours", type=int, default=168,
                        help="Only prompts within this many hours (default: 168 = 7 days).")
    parser.add_argument("--all", action="store_true",
                        help="Ignore time window; import every transcript prompt.")
    parser.add_argument("--dry-run", action="store_true",
                        help="Preview without writing session.jsonl.")
    args = parser.parse_args()

    repo_root = Path.cwd()
    origin = git("git remote get-url origin")
    if not origin:
        print("[cursor-backfill] No git remote origin — run inside the repo.", file=sys.stderr)
        sys.exit(1)

    repo = origin.rstrip("/").split("/")[-1].replace(".git", "")
    branch = git("git rev-parse --abbrev-ref HEAD")
    commit = git("git rev-parse --short HEAD")
    student = git("git config user.email") or os.environ.get("USERNAME", "unknown")

    transcripts_dir = find_transcripts_dir(repo_root)
    if not transcripts_dir:
        slug = repo_slug(repo_root)
        print(f"[cursor-backfill] No transcripts dir for slug '{slug}'.", file=sys.stderr)
        sys.exit(1)

    log_dir = Path(os.environ.get("AI_LOG_DIR", ".ai-log"))
    log_dir.mkdir(exist_ok=True)
    log_file = log_dir / "session.jsonl"

    logged_ids, logged_prompts = load_existing_keys(log_dir)
    cutoff = None if args.all else datetime.now(tz=VN_TZ) - timedelta(hours=args.hours)

    new_entries: list[dict] = []
    for msg in iter_user_messages(transcripts_dir, cutoff):
        entry = build_entry(msg, repo, branch, commit, student)
        if entry["entry_id"] in logged_ids:
            continue
        if entry["prompt"][:500] in logged_prompts:
            continue
        new_entries.append(entry)
        logged_ids.add(entry["entry_id"])
        logged_prompts.add(entry["prompt"][:500])

    if not new_entries:
        scope = "all time" if args.all else f"{args.hours}h"
        print(f"[cursor-backfill] No new prompts to backfill ({scope}).", file=sys.stderr)
        sys.exit(0)

    if args.dry_run:
        print(f"[cursor-backfill] DRY RUN — would add {len(new_entries)} entries:\n")
        for e in new_entries:
            preview = e["prompt"].replace("\n", " ")[:100]
            print(f"  [{e['ts'][:19]}] {preview}")
        sys.exit(0)

    with open(log_file, "a", encoding="utf-8") as f:
        for e in new_entries:
            f.write(json.dumps(e, ensure_ascii=False) + "\n")

    print(f"[cursor-backfill] Added {len(new_entries)} prompt(s) → {log_file}", file=sys.stderr)


if __name__ == "__main__":
    main()
