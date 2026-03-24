export function EmptyState() {
  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center gap-6 text-center px-8 bg-neutral-900"
      data-testid="empty-state"
    >
      <div className="flex flex-col items-center gap-3">
        <span className="text-8xl" role="img" aria-label="trophy">
          🏆
        </span>
        <h2 className="text-3xl font-black text-white tracking-tight">
          All done!
        </h2>
        <p className="text-white/60 text-lg leading-relaxed max-w-xs">
          You've rated every snack. Check the leaderboard to see what the office thinks.
        </p>
      </div>

      <div className="w-16 h-px bg-white/20" />

      <p className="text-white/30 text-sm">
        New snacks coming soon
      </p>
    </div>
  );
}
