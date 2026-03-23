import { snacks } from "@/data/snacks";
import { votesAtom } from "@/store/snackStore";
import { act, render, screen } from "@testing-library/react";
import { Provider, createStore } from "jotai";
import { describe, expect, it, vi } from "vitest";
import { Leaderboard } from "./Leaderboard";

vi.mock("@/lib/supabase", () => ({
  supabase: {
    from: vi.fn(() => ({
      select: vi.fn(() => Promise.resolve({ data: [], error: null })),
    })),
  },
}));

function renderWithStore(store = createStore()) {
  return render(
    <Provider store={store}>
      <Leaderboard />
    </Provider>,
  );
}

describe("Leaderboard", () => {
  it("renders all snack titles", async () => {
    renderWithStore();
    await act(async () => {});
    for (const snack of snacks) {
      expect(screen.getByText(snack.title)).toBeInTheDocument();
    }
  });

  it("shows rank numbers 1 through 10", async () => {
    renderWithStore();
    await act(async () => {});
    for (let i = 1; i <= 10; i++) {
      expect(screen.getByText(String(i))).toBeInTheDocument();
    }
  });

  it("shows 'No votes yet' when no snack has been voted on", async () => {
    renderWithStore();
    await act(async () => {});
    const noVoteLabels = screen.getAllByText("No votes yet");
    expect(noVoteLabels.length).toBe(snacks.length);
  });

  it("places liked snack above disliked snack in ranking", async () => {
    const store = createStore();
    store.set(votesAtom, {
      [snacks[0].id]: "like",
      [snacks[1].id]: "dislike",
    });
    renderWithStore(store);
    await act(async () => {});

    const titles = screen
      .getAllByRole("img")
      .map((img) => (img as HTMLImageElement).alt);

    const likedIndex = titles.indexOf(snacks[0].title);
    const dislikedIndex = titles.indexOf(snacks[1].title);
    expect(likedIndex).toBeLessThan(dislikedIndex);
  });

  it("renders vote bar for voted snacks", async () => {
    const store = createStore();
    store.set(votesAtom, { [snacks[0].id]: "like" });
    renderWithStore(store);
    await act(async () => {});

    expect(screen.getAllByLabelText("vote bar").length).toBeGreaterThan(0);
  });
});
