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
    return <div className="absolute inset-0 bg-muted animate-pulse" />;
  }

  if (!topSnack) {
    return <EmptyState />;
  }

  return (
    <div className="absolute inset-0" data-testid="card-stack">
      <div className="absolute inset-0 overflow-hidden">
        <img
          src={topSnack.image}
          alt=""
          className="absolute inset-0 w-full h-full object-cover scale-125 blur-3xl brightness-50"
        />
      </div>
      <SwipeCard
        key={topSnack.id}
        snack={topSnack}
        onVote={handleVote}
        ref={cardRef}
      />
      <LoginPrompt show={showLoginPrompt} />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-black/90 to-transparent z-10" />
      <div className="absolute inset-x-0 bottom-10 z-20 flex flex-col gap-4">
        <h2 className="text-white text-2xl font-bold text-center px-6 drop-shadow-lg">
          {topSnack.title}
        </h2>
        <ActionButtons onSwipe={handleButtonSwipe} />
      </div>
    </div>
  );
}
