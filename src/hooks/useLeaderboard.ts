import { snacks } from "@/data/snacks";
import { supabase } from "@/lib/supabase";
import { leaderboardAtom } from "@/store/snackStore";
import type { SnackScore } from "@/store/snackStore";
import { useAtomValue } from "jotai";
import { useCallback, useEffect, useState } from "react";

type VoteRow = { snack_id: string; vote_type: string };

function aggregateRows(rows: VoteRow[]): SnackScore[] {
  const counts: Record<
    string,
    { likes: number; dislikes: number; neutrals: number }
  > = {};

  for (const snack of snacks) {
    counts[snack.id] = { likes: 0, dislikes: 0, neutrals: 0 };
  }

  for (const row of rows) {
    const c = counts[row.snack_id];
    if (!c) continue;
    if (row.vote_type === "like") c.likes++;
    else if (row.vote_type === "dislike") c.dislikes++;
    else if (row.vote_type === "neutral") c.neutrals++;
  }

  return snacks
    .map((snack) => {
      const { likes, dislikes, neutrals } = counts[snack.id];
      return {
        id: snack.id,
        title: snack.title,
        image: snack.image,
        likes,
        dislikes,
        neutrals,
        total: likes - dislikes,
      };
    })
    .sort((a, b) => {
      const aTotal = a.likes + a.dislikes + a.neutrals;
      const bTotal = b.likes + b.dislikes + b.neutrals;
      if (aTotal === 0 && bTotal === 0) return 0;
      if (aTotal === 0) return 1;
      if (bTotal === 0) return -1;
      const likePctDiff = b.likes / bTotal - a.likes / aTotal;
      if (likePctDiff !== 0) return likePctDiff;
      return b.neutrals / bTotal - a.neutrals / aTotal;
    });
}

export function useLeaderboard() {
  const localScores = useAtomValue(leaderboardAtom);
  const [scores, setScores] = useState<SnackScore[]>(localScores);
  const [loading, setLoading] = useState(true);

  const fetchScores = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("votes")
      .select("snack_id, vote_type");

    if (error || !data || data.length === 0) {
      setScores(localScores);
    } else {
      setScores(aggregateRows(data as VoteRow[]));
    }
    setLoading(false);
  }, [localScores]);

  useEffect(() => {
    fetchScores();
  }, [fetchScores]);

  return { scores, loading, refetch: fetchScores };
}
