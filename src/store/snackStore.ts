import type { VoteDirection } from "@/components/SwipeCard";
import { snacks } from "@/data/snacks";
import { atom } from "jotai";

export const votesAtom = atom<Record<string, VoteDirection>>({});

export const unvotedSnacksAtom = atom((get) => {
  const votes = get(votesAtom);
  return snacks.filter((snack) => !(snack.id in votes));
});
