#!/bin/bash
set -e

TASKS_FILE="claude-tasks.txt"
PROGRESS_FILE="claude-progress.txt"

# ── Phase 1: Verify task list exists ──────────────────────────
if [ ! -f "$TASKS_FILE" ]; then
  echo "❌ $TASKS_FILE not found. Create it first."
  exit 1
fi

echo "📋 Task list:"
cat "$TASKS_FILE"

# ── Phase 2: Execute tasks one by one ─────────────────────────
echo ""
echo "🚀 Starting execution loop..."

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

  claude -p "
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
  "

  echo "✓  Done: $task"
done < "$TASKS_FILE"

echo ""
echo "🎉 All tasks complete!"
