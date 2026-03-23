import { ActionButtons } from "@/components/ActionButtons";
import { EmptyState } from "@/components/EmptyState";
import {
  SwipeCard,
  type SwipeCardHandle,
  type VoteDirection,
} from "@/components/SwipeCard";
import { unvotedSnacksAtom, votesAtom } from "@/store/snackStore";
import { useAtom, useSetAtom } from "jotai";
import { useRef } from "react";

export function CardStack() {
  const [unvotedSnacks] = useAtom(unvotedSnacksAtom);
  const setVotes = useSetAtom(votesAtom);
  const cardRef = useRef<SwipeCardHandle>(null);

  const topSnack = unvotedSnacks[0];

  const handleVote = (direction: VoteDirection) => {
    if (!topSnack) return;
    setVotes((prev) => ({ ...prev, [topSnack.id]: direction }));
  };

  const handleButtonSwipe = (direction: VoteDirection) => {
    cardRef.current?.swipe(direction);
  };

  if (!topSnack) {
    return <EmptyState />;
  }

  return (
    <div className="w-full px-4" data-testid="card-stack">
      <SwipeCard snack={topSnack} onVote={handleVote} ref={cardRef} />
      <ActionButtons onSwipe={handleButtonSwipe} />
    </div>
  );
}
