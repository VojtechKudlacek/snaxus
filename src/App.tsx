import { CardStack } from "@/components/CardStack";
import { Layout } from "@/components/Layout";
import { Leaderboard } from "@/components/Leaderboard";
import { useState } from "react";

type View = "cards" | "leaderboard";

export function App() {
  const [view, setView] = useState<View>("cards");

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
    <Layout headerRight={toggleButton}>
      {view === "cards" ? <CardStack /> : <Leaderboard />}
    </Layout>
  );
}
