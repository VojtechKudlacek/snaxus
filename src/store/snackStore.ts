import type { VoteDirection } from "@/components/SwipeCard";
import { snacks } from "@/data/snacks";
import type { User } from "@supabase/supabase-js";
import { atom } from "jotai";

export const userAtom = atom<User | null>(null);

export const votesAtom = atom<Record<string, VoteDirection>>({});

export const votesLoadingAtom = atom<boolean>(true);

export const unvotedSnacksAtom = atom((get) => {
  const votes = get(votesAtom);
  return snacks.filter((snack) => !(snack.id in votes));
});

export type SnackScore = {
  id: string;
  title: string;
  image: string;
  likes: number;
  dislikes: number;
  neutrals: number;
  total: number;
};

export const leaderboardAtom = atom((get) => {
  const votes = get(votesAtom);
  const scores: SnackScore[] = snacks.map((snack) => {
    const direction = votes[snack.id];
    return {
      id: snack.id,
      title: snack.title,
      image: snack.image,
      likes: direction === "like" ? 1 : 0,
      dislikes: direction === "dislike" ? 1 : 0,
      neutrals: direction === "neutral" ? 1 : 0,
      total: direction === "like" ? 1 : direction === "dislike" ? -1 : 0,
    };
  });
  return scores.sort((a, b) => b.total - a.total || b.likes - a.likes);
});
