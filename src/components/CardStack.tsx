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
import { AnimatePresence, motion } from "framer-motion";
import { useAtom, useAtomValue } from "jotai";
import { useEffect, useRef, useState } from "react";

const VOTE_LABELS: Record<VoteDirection, { text: string; color: string }> = {
  like: { text: "LIKE", color: "text-green-500 border-green-500" },
  dislike: { text: "NOPE", color: "text-red-500 border-red-500" },
  neutral: { text: "MEH", color: "text-gray-400 border-gray-400" },
};

export function CardStack() {
  const [unvotedSnacks] = useAtom(unvotedSnacksAtom);
  const user = useAtomValue(userAtom);
  const votesLoading = useAtomValue(votesLoadingAtom);
  const { submitVote } = useVotes();
  const cardRef = useRef<SwipeCardHandle>(null);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [voteFeedback, setVoteFeedback] = useState<VoteDirection | null>(null);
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
    const snackId = topSnack.id;
    setVoteFeedback(direction);
    dismissTimer.current = setTimeout(() => {
      setVoteFeedback(null);
      submitVote(snackId, direction);
    }, 500);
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

      <AnimatePresence>
        {voteFeedback && (
          <motion.div
            key="vote-feedback"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="absolute inset-0 flex items-center justify-center z-30 pointer-events-none"
          >
            <span
              className={`text-8xl font-black uppercase tracking-widest border-[6px] rounded-xl px-5 py-2 ${VOTE_LABELS[voteFeedback].color}`}
            >
              {VOTE_LABELS[voteFeedback].text}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-black/90 to-transparent z-10" />
      <div className="absolute inset-x-0 bottom-10 z-20 flex flex-col gap-4">
        <h2 className="text-white text-2xl font-bold text-center drop-shadow-lg">
          {topSnack.title}
        </h2>
        <ActionButtons onSwipe={handleButtonSwipe} />
      </div>
    </div>
  );
}
