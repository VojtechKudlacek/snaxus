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

  const headerLeft = <AuthButton />;

  const toggleButton = (
    <button
      type="button"
      onClick={() => setView((v) => (v === "cards" ? "leaderboard" : "cards"))}
      className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
      aria-label={view === "cards" ? "Show leaderboard" : "Show cards"}
    >
      {view === "cards" ? "🏆" : "🃏"}
    </button>
  );

  return (
    <Layout headerLeft={headerLeft} headerRight={toggleButton}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={view}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="flex-1 flex flex-col"
        >
          {view === "cards" ? <CardStack /> : <Leaderboard />}
        </motion.div>
      </AnimatePresence>
    </Layout>
  );
}
