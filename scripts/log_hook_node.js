#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

function git(command) {
  try {
    return execSync(command, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return '';
  }
}

function getTool() {
  const arg = process.argv.find((item) => item.startsWith('--tool='));
  if (arg) {
    return arg.split('=')[1].toLowerCase();
  }

  return (process.env.AI_TOOL_NAME || 'unknown').toLowerCase();
}

function readStdin() {
  return new Promise((resolve) => {
    let raw = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk) => {
      raw += chunk;
    });
    process.stdin.on('end', () => resolve(raw.trim()));
  });
}

async function main() {
  const raw = await readStdin();

  if (!raw) {
    return;
  }

  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return;
  }

  const event = data.hook_event_name || data.event || '';
  const prompt = String(data.prompt || '').slice(0, 1000);
  const lifecycleEvents = new Set(['Stop', 'stop', 'SessionEnd', 'sessionEnd', 'AfterModel']);

  if (!prompt && !lifecycleEvents.has(event)) {
    return;
  }

  const origin = git('git remote get-url origin');
  if (!origin) {
    return;
  }

  let repo = origin.replace(/\/$/, '').split('/').pop() || '';
  repo = repo.replace(/\.git$/, '');

  const entry = {
    ts: new Date().toISOString(),
    tool: getTool(),
    event,
    session_id: data.session_id || data.conversation_id || data.generation_id || '',
    model: data.model || '',
    repo,
    branch: git('git rev-parse --abbrev-ref HEAD'),
    commit: git('git rev-parse --short HEAD'),
    student: git('git config user.email'),
    prompt,
    turn_id: data.turn_id || '',
    transcript_path: data.transcript_path || '',
  };

  const logDir = process.env.AI_LOG_DIR || '.ai-log';
  fs.mkdirSync(logDir, { recursive: true });
  fs.appendFileSync(path.join(logDir, 'session.jsonl'), `${JSON.stringify(entry)}\n`, 'utf8');

  // Codex validates hook stdout for lifecycle events. Keep stdout empty so the
  // hook can log without interfering with the CLI event schema.
}

main().catch(() => {
  process.exit(0);
});
