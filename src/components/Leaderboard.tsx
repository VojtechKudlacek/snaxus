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
        className="h-1.5 w-full rounded-full bg-white/10"
        aria-label="no votes yet"
      />
    );
  }

  const likePct = (likes / total) * 100;
  const neutralPct = (neutrals / total) * 100;
  const dislikePct = (dislikes / total) * 100;

  return (
    <div
      className="flex h-1.5 w-full overflow-hidden rounded-full"
      aria-label="vote bar"
    >
      {likes > 0 && (
        <div
          className="bg-green-500"
          style={{ width: `${likePct}%` }}
          aria-label={`${likes} likes`}
        />
      )}
      {neutrals > 0 && (
        <div
          className="bg-yellow-400"
          style={{ width: `${neutralPct}%` }}
          aria-label={`${neutrals} neutrals`}
        />
      )}
      {dislikes > 0 && (
        <div
          className="bg-red-400"
          style={{ width: `${dislikePct}%` }}
          aria-label={`${dislikes} dislikes`}
        />
      )}
    </div>
  );
}

function LeaderboardSkeleton() {
  return (
    <div className="flex flex-col gap-2 px-4 py-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton
          key={i}
          className="flex items-center gap-3 rounded-2xl bg-white/8 p-3 animate-pulse"
        >
          <div className="w-6 h-4 bg-white/10 rounded" />
          <div className="h-14 w-14 rounded-xl bg-white/10 shrink-0" />
          <div className="flex flex-1 flex-col gap-2 min-w-0">
            <div className="h-4 bg-white/10 rounded w-3/4" />
            <div className="h-1.5 bg-white/10 rounded-full w-full" />
            <div className="h-3 bg-white/10 rounded w-1/2" />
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
    await resetVotes();
    await refetch();
  };

  if (loading) {
    return <LeaderboardSkeleton />;
  }

  return (
    <div className="flex flex-col gap-2 px-4 py-4">
      {hasVoted && (
        <button
          type="button"
          onClick={handleReset}
          className="self-end rounded-lg bg-red-500/15 px-3 py-1.5 text-sm font-medium text-red-400 hover:bg-red-500/25 transition-colors"
        >
          Reset my votes
        </button>
      )}
      {scores.map((snack, index) => (
        <div
          key={snack.id}
          className="flex items-center gap-3 rounded-2xl bg-white/8 p-3 transition-colors hover:bg-white/12"
        >
          <span className="w-6 text-center text-sm font-bold text-white/30">
            {index + 1}
          </span>
          <img
            src={snack.image}
            alt={snack.title}
            className="h-14 w-14 rounded-xl object-cover"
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
            <span className="text-xs text-white/40">
              {snack.likes + snack.dislikes + snack.neutrals === 0
                ? "No votes yet"
                : `${snack.likes} like · ${snack.neutrals} meh · ${snack.dislikes} nope`}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
