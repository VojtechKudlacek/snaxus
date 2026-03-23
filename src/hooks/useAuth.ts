import type { VoteDirection } from "@/components/SwipeCard";
import { supabase } from "@/lib/supabase";
import { userAtom, votesAtom, votesLoadingAtom } from "@/store/snackStore";
import type { User } from "@supabase/supabase-js";
import { useSetAtom } from "jotai";
import { useEffect } from "react";

async function loadVotes(
  user: User,
  setVotes: (v: Record<string, VoteDirection>) => void,
  setLoading: (v: boolean) => void,
) {
  setLoading(true);
  const { data } = await supabase
    .from("votes")
    .select("snack_id, vote_type")
    .eq("user_id", user.id);

  if (data) {
    const votes: Record<string, VoteDirection> = {};
    for (const row of data) {
      votes[row.snack_id] = row.vote_type as VoteDirection;
    }
    setVotes(votes);
  }
  setLoading(false);
}

export function useAuth() {
  const setUser = useSetAtom(userAtom);
  const setVotes = useSetAtom(votesAtom);
  const setVotesLoading = useSetAtom(votesLoadingAtom);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      const user = session?.user ?? null;
      setUser(user);
      if (user) {
        loadVotes(user, setVotes, setVotesLoading);
      } else {
        setVotesLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user ?? null;
      setUser(user);
      if (user) {
        loadVotes(user, setVotes, setVotesLoading);
      } else {
        setVotes({});
        setVotesLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, [setUser, setVotes, setVotesLoading]);
}

export async function signInWithGoogle() {
  await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: window.location.origin },
  });
}

export async function signOut() {
  await supabase.auth.signOut();
}
