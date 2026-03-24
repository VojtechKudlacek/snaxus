import { AuthButton } from "@/components/AuthButton";
import { CardStack } from "@/components/CardStack";
import { Leaderboard } from "@/components/Leaderboard";
import { useAuth } from "@/hooks/useAuth";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";

type View = "cards" | "leaderboard";

function LeaderboardIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  );
}

function CardsIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* back card — no fill, full outline visible */}
      <rect x="1" y="2" width="14" height="18" rx="2" />
      {/* middle card — filled to mask back card, only peeking edges visible */}
      <rect x="4.5" y="4" width="14" height="18" rx="2" fill="#1c1917" />
      {/* front card — filled to mask middle card */}
      <rect x="8" y="6" width="14" height="18" rx="2" fill="#1c1917" />
    </svg>
  );
}

export function App() {
  useAuth();
  const [view, setView] = useState<View>("cards");

  return (
    <div className="fixed inset-0 bg-stone-900 flex justify-center overflow-hidden">
      <div className="relative w-full max-w-[430px] h-full">
        {/* Shared header — absolutely overlaid on both views */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/60 to-transparent z-20" />
        <div className="absolute top-0 left-6 right-6 h-16 flex items-center justify-between z-30">
          <AuthButton overlay />
          {view === "cards" ? (
            <button
              type="button"
              onClick={() => setView("leaderboard")}
              className="text-white/70 hover:text-white transition-colors"
              aria-label="Show leaderboard"
            >
              <LeaderboardIcon />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setView("cards")}
              className="text-white/70 hover:text-white transition-colors"
              aria-label="Show cards"
            >
              <CardsIcon />
            </button>
          )}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {view === "cards" ? (
            <motion.div
              key="cards"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="absolute inset-0"
            >
              <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/70 to-transparent z-20" />
              <CardStack />
            </motion.div>
          ) : (
            <motion.div
              key="leaderboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="absolute inset-0 overflow-y-auto"
            >
              <Leaderboard />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
