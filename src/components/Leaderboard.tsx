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
        className="h-2 w-full rounded-full bg-gray-100"
        aria-label="no votes yet"
      />
    );
  }

  const likePct = (likes / total) * 100;
  const neutralPct = (neutrals / total) * 100;
  const dislikePct = (dislikes / total) * 100;

  return (
    <div
      className="flex h-2 w-full overflow-hidden rounded-full"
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
    <div className="flex flex-col gap-3 px-4 py-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton
          key={i}
          className="flex items-center gap-3 rounded-xl bg-white p-3 shadow-sm animate-skeleton"
        >
          <div className="w-6 h-4 bg-gray-200 rounded" />
          <div className="h-12 w-12 rounded-lg bg-gray-200 shrink-0" />
          <div className="flex flex-1 flex-col gap-2 min-w-0">
            <div className="h-4 bg-gray-200 rounded w-3/4" />
            <div className="h-2 bg-gray-200 rounded-full w-full" />
            <div className="h-3 bg-gray-200 rounded w-1/2" />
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
    <div className="flex flex-col gap-3 px-4 py-4">
      {hasVoted && (
        <button
          type="button"
          onClick={handleReset}
          className="self-end rounded-lg bg-red-100 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-200 active:bg-red-300"
        >
          Reset my votes
        </button>
      )}
      {scores.map((snack, index) => (
        <div
          key={snack.id}
          className="flex items-center gap-3 rounded-xl bg-white p-3 shadow-sm transition-shadow hover:shadow-md"
        >
          <span className="w-6 text-center text-sm font-bold text-gray-400">
            {index + 1}
          </span>
          <img
            src={snack.image}
            alt={snack.title}
            className="h-12 w-12 rounded-lg object-cover"
          />
          <div className="flex flex-1 flex-col gap-1 min-w-0">
            <span className="truncate text-sm font-semibold text-gray-800">
              {snack.title}
            </span>
            <VoteBar
              likes={snack.likes}
              dislikes={snack.dislikes}
              neutrals={snack.neutrals}
            />
            <span className="text-xs text-gray-400">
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
