import { AuthButton } from "@/components/AuthButton";
import { CardStack } from "@/components/CardStack";
import { Layout } from "@/components/Layout";
import { Leaderboard } from "@/components/Leaderboard";
import { useAuth } from "@/hooks/useAuth";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";

type View = "cards" | "leaderboard";

export function App() {
  useAuth();
  const [view, setView] = useState<View>("cards");

  if (view === "cards") {
    return (
      <div className="fixed inset-0 bg-neutral-900 flex justify-center overflow-hidden">
        <div className="relative w-full max-w-[430px]">
          <CardStack />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/70 to-transparent z-20" />
          <div className="absolute inset-x-0 top-0 z-30 px-4 h-14 flex items-center justify-between">
            <div className="w-10 flex justify-start">
              <AuthButton overlay />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white">
              Snaxus
            </h1>
            <div className="w-10 flex justify-end">
              <button
                type="button"
                onClick={() => setView("leaderboard")}
                className="text-sm font-medium text-white/70 hover:text-white transition-colors"
                aria-label="Show leaderboard"
              >
                🏆
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Layout
      headerLeft={<AuthButton />}
      headerRight={
        <button
          type="button"
          onClick={() => setView("cards")}
          className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Show cards"
        >
          🃏
        </button>
      }
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key="leaderboard"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="flex-1 flex flex-col"
        >
          <Leaderboard />
        </motion.div>
      </AnimatePresence>
    </Layout>
  );
}
