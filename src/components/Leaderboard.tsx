import { useLeaderboard } from "@/hooks/useLeaderboard";
import { useVotes } from "@/hooks/useVotes";
import { userAtom } from "@/store/snackStore";
import { useAtomValue } from "jotai";

function VoteBar({
  likes,
  dislikes,
  neutrals,
}: {
  likes: number;
  dislikes: number;
  neutrals: number;
}) {
  const total = likes + dislikes + neutrals;
  if (total === 0) {
    return (
      <div
        className="h-7 w-full rounded-lg bg-neutral-700 flex items-center px-3"
        aria-label="no votes yet"
      >
        <span className="text-xs text-white/30">No votes yet</span>
      </div>
    );
  }

  const likePct = Math.round((likes / total) * 100);
  const neutralPct = Math.round((neutrals / total) * 100);
  const dislikePct = Math.round((dislikes / total) * 100);

  return (
    <div
      className="flex h-7 w-full overflow-hidden rounded-lg"
      aria-label="vote bar"
    >
      {likes > 0 && (
        <div
          className="flex items-center justify-center bg-green-500/70 text-white text-xs font-semibold shrink-0"
          style={{ width: `${likePct}%` }}
          aria-label={`${likes} likes`}
        >
          {likePct >= 18 && `${likePct}% (${likes})`}
        </div>
      )}
      {neutrals > 0 && (
        <div
          className="flex items-center justify-center bg-yellow-500/70 text-white text-xs font-semibold shrink-0"
          style={{ width: `${neutralPct}%` }}
          aria-label={`${neutrals} neutrals`}
        >
          {neutralPct >= 18 && `${neutralPct}% (${neutrals})`}
        </div>
      )}
      {dislikes > 0 && (
        <div
          className="flex items-center justify-center bg-red-500/70 text-white text-xs font-semibold shrink-0"
          style={{ width: `${dislikePct}%` }}
          aria-label={`${dislikes} dislikes`}
        >
          {dislikePct >= 18 && `${dislikePct}% (${dislikes})`}
        </div>
      )}
    </div>
  );
}

function LeaderboardSkeleton() {
  return (
    <div className="flex flex-col gap-3 px-4 pt-20 pb-8">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton
          key={i}
          className="flex items-center gap-4 rounded-2xl bg-neutral-800 p-2 animate-pulse"
        >
          <div className="h-14 w-14 rounded-xl bg-neutral-700 shrink-0" />
          <div className="flex flex-1 flex-col gap-2 min-w-0">
            <div className="h-4 bg-neutral-700 rounded w-3/4" />
            <div className="h-7 bg-neutral-700 rounded-lg w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function Leaderboard() {
  const { scores, loading, refetch } = useLeaderboard();
  const { resetVotes, votes } = useVotes();
  const user = useAtomValue(userAtom);

  const hasVoted = user !== null && Object.keys(votes).length > 0;

  const handleReset = async () => {
    if (!window.confirm("Reset all your votes?")) return;
    await resetVotes();
    await refetch();
  };

  if (loading) {
    return <LeaderboardSkeleton />;
  }

  return (
    <div className="flex flex-col gap-3 px-4 pt-20 pb-8">
      {scores
        .filter((s) => s.likes + s.dislikes + s.neutrals > 0)
        .map((snack) => (
          <div
            key={snack.id}
            className="flex items-center gap-4 rounded-2xl bg-neutral-800 p-2 transition-colors hover:bg-neutral-700"
          >
            <img
              src={snack.image}
              alt={snack.title}
              className="h-14 w-14 rounded-xl object-cover shrink-0"
            />
            <div className="flex flex-1 flex-col gap-1.5 min-w-0">
              <span className="truncate text-sm font-semibold text-white">
                {snack.title}
              </span>
              <VoteBar
                likes={snack.likes}
                dislikes={snack.dislikes}
                neutrals={snack.neutrals}
              />
            </div>
          </div>
        ))}

      {hasVoted && (
        <button
          type="button"
          onClick={handleReset}
          className="mt-4 self-center rounded-lg bg-red-500/15 px-4 py-2 text-sm font-medium text-red-400 hover:bg-red-500/25 transition-colors"
        >
          Reset my votes
        </button>
      )}
    </div>
  );
}
