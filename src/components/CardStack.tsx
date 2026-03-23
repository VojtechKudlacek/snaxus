import { ActionButtons } from "@/components/ActionButtons";
import { EmptyState } from "@/components/EmptyState";
import { LoginPrompt } from "@/components/LoginPrompt";
import {
  SwipeCard,
  type SwipeCardHandle,
  type VoteDirection,
} from "@/components/SwipeCard";
import { useVotes } from "@/hooks/useVotes";
import {
  unvotedSnacksAtom,
  userAtom,
  votesLoadingAtom,
} from "@/store/snackStore";
import { useAtom, useAtomValue } from "jotai";
import { useEffect, useRef, useState } from "react";

export function CardStack() {
  const [unvotedSnacks] = useAtom(unvotedSnacksAtom);
  const user = useAtomValue(userAtom);
  const votesLoading = useAtomValue(votesLoadingAtom);
  const { submitVote } = useVotes();
  const cardRef = useRef<SwipeCardHandle>(null);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const dismissTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const topSnack = unvotedSnacks[0];

  useEffect(() => {
    return () => {
      if (dismissTimer.current) clearTimeout(dismissTimer.current);
    };
  }, []);

  const triggerLoginPrompt = () => {
    setShowLoginPrompt(true);
    if (dismissTimer.current) clearTimeout(dismissTimer.current);
    dismissTimer.current = setTimeout(() => setShowLoginPrompt(false), 2500);
  };

  const handleVote = (direction: VoteDirection) => {
    if (!user) {
      triggerLoginPrompt();
      return;
    }
    if (!topSnack) return;
    submitVote(topSnack.id, direction);
  };

  const handleButtonSwipe = (direction: VoteDirection) => {
    if (!user) {
      triggerLoginPrompt();
      return;
    }
    cardRef.current?.swipe(direction);
  };

  if (votesLoading) {
    return (
      <div className="relative w-full px-4">
        <div className="w-full aspect-[3/4] rounded-2xl bg-muted animate-pulse" />
      </div>
    );
  }

  if (!topSnack) {
    return <EmptyState />;
  }

  return (
    <div className="relative w-full px-4" data-testid="card-stack">
      <LoginPrompt show={showLoginPrompt} />
      <SwipeCard
        key={topSnack.id}
        snack={topSnack}
        onVote={handleVote}
        ref={cardRef}
      />
      <ActionButtons onSwipe={handleButtonSwipe} />
    </div>
  );
}
