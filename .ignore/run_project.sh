#!/bin/bash
set -e

TASKS_FILE="claude-tasks.txt"
PROGRESS_FILE="claude-progress.txt"
LOG_FILE="claude-run.log"

# ── Trap for clean shutdown ────────────────────────────────────
CLAUDE_PID=""
cleanup() {
  echo ""
  echo "⚠  Interrupted — cleaning up..."
  if [ -n "$CLAUDE_PID" ] && kill -0 "$CLAUDE_PID" 2>/dev/null; then
    kill "$CLAUDE_PID"
    wait "$CLAUDE_PID" 2>/dev/null || true
  fi
  echo "✋ Stopped."
  exit 1
}
trap cleanup INT TERM

# ── Phase 1: Verify task list exists ──────────────────────────
if [ ! -f "$TASKS_FILE" ]; then
  echo "❌ $TASKS_FILE not found. Create it first."
  exit 1
fi

echo "📋 Task list:"
cat "$TASKS_FILE"

echo ""
echo "📝 Logging to: $LOG_FILE"
echo "   Tail it in another terminal: tail -f $LOG_FILE"
echo ""
echo "🚀 Starting execution loop..."

# ── Phase 2: Execute tasks one by one ─────────────────────────
while IFS= read -r task; do
  # Skip blank lines
  [ -z "$task" ] && continue

  # Skip already-completed tasks
  if grep -qF "DONE: $task" "$PROGRESS_FILE" 2>/dev/null; then
    echo "⏭  Already done: $task"
    continue
  fi

  echo ""
  echo "▶  Starting: $task"
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] ▶ Starting: $task" >> "$LOG_FILE"

  claude \
    --model claude-sonnet-4-6 \
    --dangerously-skip-permissions \
    --effort medium \
    -p "
    Read CLAUDE.md for project conventions.
    Read $PROGRESS_FILE to understand what has already been built.

    Your ONLY task is: $task

    Steps:
    1. Check the app builds and tests pass. If broken, fix it first.
    2. Implement the task.
    3. Run tests and lint. Fix any failures before continuing.
    4. Commit with a conventional commit message in the format '<type>: <description>' where type is one of: feat, fix, refactor, chore, test, docs, style. Choose the most appropriate type for this task.
    5. Append this exact line to $PROGRESS_FILE:
       DONE: $task — <one sentence summary of what you did>
    6. Append a diary entry to claude-diary.txt in this format:

       === <task name> ===

       What I did: <brief description of the implementation>

       How I solved it: <approach taken, key decisions made>

       Issues encountered: <any problems hit and how they were resolved, or 'None' if smooth>

    Stop after step 6. Do not implement anything else.
  " 2>&1 | tee -a "$LOG_FILE" &

  CLAUDE_PID=$!
  wait "$CLAUDE_PID"
  CLAUDE_PID=""

  echo "✓  Done: $task"
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] ✓ Done: $task" >> "$LOG_FILE"
done < "$TASKS_FILE"

echo ""
echo "🎉 All tasks complete!"
echo "[$(date '+%Y-%m-%d %H:%M:%S')] 🎉 All tasks complete!" >> "$LOG_FILE"
