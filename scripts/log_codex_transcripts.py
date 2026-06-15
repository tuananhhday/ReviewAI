#!/usr/bin/env python3
"""
Backfill .ai-log/session.jsonl from Codex Desktop session transcripts.

Source:
  ~/.codex/sessions/YYYY/MM/DD/rollout-*.jsonl

Usage:
  python scripts/log_codex_transcripts.py --all
  python scripts/log_codex_transcripts.py --hours 168
  python scripts/log_codex_transcripts.py --dry-run --all
"""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
from datetime import datetime, timezone, timedelta
from pathlib import Path

VN_TZ = timezone(timedelta(hours=7))
SKIP_PREFIXES = (
    "<environment_context>",
    "<developer_context>",
    "<turn_aborted>",
    "<apps_instructions>",
    "<skills_instructions>",
    "<plugins_instructions>",
)


def git(cmd: str) -> str:
    try:
        return subprocess.check_output(
            cmd.split(), shell=False, text=True, stderr=subprocess.DEVNULL
        ).strip()
    except Exception:
        return ""


def parse_timestamp(raw: str) -> datetime | None:
    if not raw:
        return None
    try:
        return datetime.fromisoformat(raw.replace("Z", "+00:00")).astimezone(VN_TZ)
    except ValueError:
        return None


def normalize_path(value: str) -> str:
    return value.strip().lower().replace("/", "\\").rstrip("\\")


def path_matches_repo(path_value: str, repo_root: Path) -> bool:
    repo_n = normalize_path(str(repo_root))
    path_n = normalize_path(path_value)
    if not repo_n or not path_n:
        return False
    return (
        path_n == repo_n
        or path_n.startswith(repo_n + "\\")
        or repo_n.startswith(path_n + "\\")
    )


def codex_sessions_dir() -> Path | None:
    env = os.environ.get("CODEX_SESSIONS_DIR")
    if env:
        p = Path(env)
        return p if p.exists() else None

    codex_home = Path(os.environ.get("CODEX_HOME", Path.home() / ".codex"))
    sessions = codex_home / "sessions"
    return sessions if sessions.exists() else None


def extract_message_text(payload: dict) -> str:
    content = payload.get("content", [])
    texts: list[str] = []
    if isinstance(content, list):
        for part in content:
            if isinstance(part, dict):
                text = part.get("text")
                if isinstance(text, str):
                    texts.append(text)
    elif isinstance(content, str):
        texts.append(content)
    return "\n".join(texts).strip()


def is_real_user_prompt(text: str) -> bool:
    stripped = text.strip()
    if len(stripped) < 2:
        return False
    lowered = stripped.lower()
    return not any(lowered.startswith(prefix) for prefix in SKIP_PREFIXES)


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
                if entry.get("tool") != "codex":
                    continue
                eid = entry.get("entry_id", "")
                if eid:
                    entry_ids.add(eid)
                prompt = str(entry.get("prompt", "")).strip()
                if prompt:
                    prompt_keys.add(prompt[:500])
    return entry_ids, prompt_keys


def iter_codex_prompts(sessions_dir: Path, repo_root: Path, cutoff: datetime | None):
    for transcript in sorted(sessions_dir.glob("**/rollout-*.jsonl")):
        session_id = transcript.stem.rsplit("-", 1)[-1]
        session_cwd = ""
        model = "codex"
        pending: list[dict] = []

        with open(transcript, encoding="utf-8") as f:
            for line_no, line in enumerate(f, start=1):
                line = line.strip()
                if not line:
                    continue
                try:
                    row = json.loads(line)
                except json.JSONDecodeError:
                    continue

                row_type = row.get("type")
                payload = row.get("payload") or {}

                if row_type == "session_meta":
                    session_id = payload.get("id") or session_id
                    session_cwd = payload.get("cwd") or session_cwd
                    continue

                if row_type == "turn_context":
                    session_cwd = payload.get("cwd") or session_cwd
                    model = payload.get("model") or model
                    continue

                if row_type != "response_item":
                    continue
                if payload.get("type") != "message" or payload.get("role") != "user":
                    continue

                text = extract_message_text(payload)
                if not is_real_user_prompt(text):
                    continue

                ts_dt = parse_timestamp(row.get("timestamp", ""))
                if cutoff and ts_dt and ts_dt < cutoff:
                    continue

                pending.append({
                    "line_no": line_no,
                    "timestamp": ts_dt.isoformat() if ts_dt else datetime.now(VN_TZ).isoformat(),
                    "text": text[:1000],
                    "model": model,
                })

        if not pending:
            continue
        if not path_matches_repo(session_cwd, repo_root):
            continue

        for msg in pending:
            yield {
                "session_id": session_id,
                "transcript_path": str(transcript),
                **msg,
            }


def build_entry(msg: dict, repo: str, branch: str, commit: str, student: str) -> dict:
    return {
        "ts": msg["timestamp"],
        "tool": "codex",
        "event": "UserPromptSubmit",
        "entry_id": f"codex-{msg['session_id']}-{msg['line_no']:06d}",
        "session_id": msg["session_id"],
        "model": msg["model"],
        "repo": repo,
        "branch": branch,
        "commit": commit,
        "student": student,
        "prompt": msg["text"],
        "response_summary": "",
        "backfill": True,
        "transcript_path": msg["transcript_path"],
    }


def main() -> None:
    if sys.platform == "win32":
        try:
            sys.stdout.reconfigure(encoding="utf-8", errors="replace")
            sys.stderr.reconfigure(encoding="utf-8", errors="replace")
        except Exception:
            pass

    parser = argparse.ArgumentParser(
        description="Backfill AI logs from Codex Desktop transcripts."
    )
    parser.add_argument("--hours", type=int, default=168,
                        help="Only prompts within this many hours (default: 168 = 7 days).")
    parser.add_argument("--all", action="store_true",
                        help="Ignore time window; import every Codex prompt.")
    parser.add_argument("--dry-run", action="store_true",
                        help="Preview without writing session.jsonl.")
    args = parser.parse_args()

    repo_root = Path.cwd()
    sessions_dir = codex_sessions_dir()
    if not sessions_dir:
        print("[codex-backfill] No Codex sessions directory found.", file=sys.stderr)
        sys.exit(0)

    origin = git("git remote get-url origin")
    repo = origin.rstrip("/").split("/")[-1].replace(".git", "") if origin else repo_root.name
    branch = git("git rev-parse --abbrev-ref HEAD")
    commit = git("git rev-parse --short HEAD")
    student = git("git config user.email") or os.environ.get("USERNAME", "unknown")

    log_dir = Path(os.environ.get("AI_LOG_DIR", ".ai-log"))
    log_dir.mkdir(exist_ok=True)
    log_file = log_dir / "session.jsonl"

    logged_ids, logged_prompts = load_existing_keys(log_dir)
    cutoff = None if args.all else datetime.now(tz=VN_TZ) - timedelta(hours=args.hours)

    new_entries: list[dict] = []
    for msg in iter_codex_prompts(sessions_dir, repo_root, cutoff):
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
        print(f"[codex-backfill] No new prompts to backfill ({scope}).", file=sys.stderr)
        sys.exit(0)

    if args.dry_run:
        print(f"[codex-backfill] DRY RUN - would add {len(new_entries)} entries:\n")
        for e in new_entries:
            preview = e["prompt"].replace("\n", " ")[:100]
            print(f"  [{e['ts'][:19]}] {preview}")
        sys.exit(0)

    with open(log_file, "a", encoding="utf-8") as f:
        for e in new_entries:
            f.write(json.dumps(e, ensure_ascii=False) + "\n")

    print(f"[codex-backfill] Added {len(new_entries)} prompt(s) -> {log_file}", file=sys.stderr)


if __name__ == "__main__":
    main()
