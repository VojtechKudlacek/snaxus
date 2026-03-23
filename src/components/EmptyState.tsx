export function EmptyState() {
  return (
    <div
      className="flex flex-col items-center justify-center gap-4 py-16 text-center"
      data-testid="empty-state"
    >
      <span className="text-6xl" role="img" aria-label="party popper">
        🎉
      </span>
      <h2 className="text-2xl font-bold text-gray-800">
        You've voted on everything!
      </h2>
      <p className="text-gray-500">Check the leaderboard to see the results.</p>
    </div>
  );
}
