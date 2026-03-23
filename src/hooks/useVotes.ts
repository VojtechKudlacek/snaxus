import type { VoteDirection } from "@/components/SwipeCard";
import { supabase } from "@/lib/supabase";
import { userAtom, votesAtom } from "@/store/snackStore";
import { useAtom, useAtomValue } from "jotai";
import { useState } from "react";

const ALLOWED_EMAILS = ["vkudlacek98@gmail.com"];
const ALLOWED_DOMAIN = "@dnanexus.com";

function isEmailAllowed(email: string): boolean {
  return email.endsWith(ALLOWED_DOMAIN) || ALLOWED_EMAILS.includes(email);
}

export type VoteError = "not_logged_in" | "not_allowed" | "submit_failed";

export function useVotes() {
  const user = useAtomValue(userAtom);
  const [votes, setVotes] = useAtom(votesAtom);
  const [voteError, setVoteError] = useState<VoteError | null>(null);

  const submitVote = async (
    snackId: string,
    direction: VoteDirection,
  ): Promise<boolean> => {
    setVoteError(null);

    if (!user) {
      setVoteError("not_logged_in");
      return false;
    }

    if (!user.email || !isEmailAllowed(user.email)) {
      setVoteError("not_allowed");
      return false;
    }

    // Optimistic update
    setVotes((prev) => ({ ...prev, [snackId]: direction }));

    const { error } = await supabase.from("votes").upsert(
      {
        user_id: user.id,
        snack_id: snackId,
        vote_type: direction,
      },
      { onConflict: "user_id,snack_id" },
    );

    if (error) {
      // Rollback optimistic update
      setVotes((prev) => {
        const next = { ...prev };
        delete next[snackId];
        return next;
      });
      setVoteError("submit_failed");
      return false;
    }

    return true;
  };

  const resetVotes = async (): Promise<boolean> => {
    if (!user) return false;

    const prev = votes;
    setVotes({});

    const { error } = await supabase
      .from("votes")
      .delete()
      .eq("user_id", user.id);

    if (error) {
      setVotes(prev);
      setVoteError("submit_failed");
      return false;
    }

    return true;
  };

  return { submitVote, resetVotes, voteError, votes };
}
