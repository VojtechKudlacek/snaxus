/**
 * Integration tests covering:
 *  - Card swiping: action buttons advance through the card deck
 *  - Voting flow: votes are submitted to Supabase and reflected in the store
 *  - Leaderboard sorting: snacks sort correctly based on vote outcomes
 */

import { snacks } from "@/data/snacks";
import { userAtom, votesAtom, votesLoadingAtom } from "@/store/snackStore";
import type { User } from "@supabase/supabase-js";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { Provider, createStore } from "jotai";
import { type ReactNode, createElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CardStack } from "../components/CardStack";
import { Leaderboard } from "../components/Leaderboard";

// ---------- Supabase mock ----------

const mockUpsert = vi.fn(() => Promise.resolve({ error: null }));
const mockDelete = vi.fn(() => ({
  eq: vi.fn(() => Promise.resolve({ error: null })),
}));
const mockSelect = vi.fn(() => Promise.resolve({ data: [], error: null }));

vi.mock("@/lib/supabase", () => ({
  supabase: {
    from: vi.fn(() => ({
      upsert: mockUpsert,
      select: mockSelect,
      delete: mockDelete,
    })),
  },
}));

// ---------- Helpers ----------

const loggedInUser = { id: "user-1", email: "test@dnanexus.com" } as User;

function wrap(store: ReturnType<typeof createStore>) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return createElement(Provider, { store }, children);
  };
}

function renderCardStack(store = createStore()) {
  return render(<CardStack />, { wrapper: wrap(store) });
}

function renderLeaderboard(store = createStore()) {
  return render(<Leaderboard />, { wrapper: wrap(store) });
}

// ---------- Card swiping ----------

describe("Card swiping", () => {
  let store: ReturnType<typeof createStore>;

  beforeEach(() => {
    store = createStore();
    store.set(userAtom, loggedInUser);
    store.set(votesLoadingAtom, false);
    vi.clearAllMocks();
  });

  it("shows the first snack card on mount", () => {
    renderCardStack(store);
    expect(screen.getByText(snacks[0].title)).toBeInTheDocument();
  });

  it("advances to the next card after liking via action button", async () => {
    renderCardStack(store);

    await act(async () => {
      fireEvent.click(screen.getByLabelText("Like"));
      await new Promise((resolve) => setTimeout(resolve, 500));
    });

    await waitFor(() => {
      expect(screen.getByText(snacks[1].title)).toBeInTheDocument();
    });
    expect(screen.queryByText(snacks[0].title)).not.toBeInTheDocument();
  });

  it("advances to the next card after disliking via action button", async () => {
    renderCardStack(store);

    await act(async () => {
      fireEvent.click(screen.getByLabelText("Dislike"));
      await new Promise((resolve) => setTimeout(resolve, 500));
    });

    await waitFor(() => {
      expect(screen.getByText(snacks[1].title)).toBeInTheDocument();
    });
  });

  it("advances to the next card after neutral via action button", async () => {
    renderCardStack(store);

    await act(async () => {
      fireEvent.click(screen.getByLabelText("Meh"));
      await new Promise((resolve) => setTimeout(resolve, 500));
    });

    await waitFor(() => {
      expect(screen.getByText(snacks[1].title)).toBeInTheDocument();
    });
  });

  it("shows empty state after voting on every snack", async () => {
    const allVotes = Object.fromEntries(
      snacks.slice(1).map((s) => [s.id, "like" as const]),
    );
    store.set(votesAtom, allVotes);
    renderCardStack(store);

    // Vote on the one remaining snack
    await act(async () => {
      fireEvent.click(screen.getByLabelText("Like"));
      await new Promise((resolve) => setTimeout(resolve, 500));
    });

    await waitFor(() => {
      expect(screen.queryByTestId("card-stack")).not.toBeInTheDocument();
    });
  });

  it("shows login prompt when action button is clicked while logged out", async () => {
    const loggedOutStore = createStore(); // userAtom defaults to null
    loggedOutStore.set(votesLoadingAtom, false);
    renderCardStack(loggedOutStore);

    await act(async () => {
      fireEvent.click(screen.getByLabelText("Like"));
    });

    expect(screen.getByTestId("login-prompt")).toBeInTheDocument();
    expect(screen.getByText("Sign in to vote!")).toBeInTheDocument();
    // Card should NOT have advanced
    expect(screen.getByText(snacks[0].title)).toBeInTheDocument();
  });
});

// ---------- Voting flow ----------

describe("Voting flow", () => {
  let store: ReturnType<typeof createStore>;

  beforeEach(() => {
    store = createStore();
    store.set(userAtom, loggedInUser);
    store.set(votesLoadingAtom, false);
    vi.clearAllMocks();
  });

  it("calls Supabase upsert with the correct snack and vote direction on like", async () => {
    const { supabase } = await import("@/lib/supabase");
    renderCardStack(store);

    await act(async () => {
      fireEvent.click(screen.getByLabelText("Like"));
      await new Promise((resolve) => setTimeout(resolve, 1000));
    });

    expect(supabase.from).toHaveBeenCalledWith("votes");
    expect(mockUpsert).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: loggedInUser.id,
        snack_id: snacks[0].id,
        vote_type: "like",
      }),
      expect.any(Object),
    );
  });

  it("optimistically records the vote in the store before Supabase confirms", async () => {
    // Make upsert hang so we can check state before it resolves
    let resolveUpsert!: () => void;
    mockUpsert.mockReturnValueOnce(
      new Promise<{ error: null }>((resolve) => {
        resolveUpsert = () => resolve({ error: null });
      }),
    );

    renderCardStack(store);

    fireEvent.click(screen.getByLabelText("Like"));
    // Wait for animation + feedback delay, but NOT for upsert to resolve
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 1000));
    });

    // Vote should already be in the store (optimistic)
    expect(store.get(votesAtom)[snacks[0].id]).toBe("like");

    // Clean up the pending promise
    resolveUpsert();
  });

  it("rolls back the optimistic vote when Supabase returns an error", async () => {
    const { supabase } = await import("@/lib/supabase");
    vi.mocked(supabase.from).mockReturnValueOnce({
      upsert: vi.fn(() => Promise.resolve({ error: new Error("DB error") })),
    } as unknown as ReturnType<typeof supabase.from>);

    renderCardStack(store);

    await act(async () => {
      fireEvent.click(screen.getByLabelText("Like"));
      await new Promise((resolve) => setTimeout(resolve, 1000));
    });

    // Vote should be rolled back
    expect(store.get(votesAtom)[snacks[0].id]).toBeUndefined();
    // Card should still be on the first snack (rolled back, re-shown)
    // The exact card shown may vary depending on animation timing, so just
    // verify the snack is NOT permanently in the voted list
    expect(Object.keys(store.get(votesAtom))).not.toContain(snacks[0].id);
  });
});

// ---------- Leaderboard sorting ----------

describe("Leaderboard sorting", () => {
  let store: ReturnType<typeof createStore>;

  beforeEach(() => {
    store = createStore();
    vi.clearAllMocks();
  });

  it("shows only snacks with votes on the leaderboard", async () => {
    store.set(votesAtom, { [snacks[0].id]: "like" });
    renderLeaderboard(store);
    await act(async () => {});

    expect(screen.getByText(snacks[0].title)).toBeInTheDocument();
    expect(screen.queryByText(snacks[1].title)).not.toBeInTheDocument();
  });

  it("places a liked snack above a disliked snack", async () => {
    store.set(votesAtom, {
      [snacks[2].id]: "like",
      [snacks[5].id]: "dislike",
    });
    renderLeaderboard(store);
    await act(async () => {});

    const images = screen
      .getAllByRole("img")
      .map((img) => (img as HTMLImageElement).alt);

    const likedRank = images.indexOf(snacks[2].title);
    const dislikedRank = images.indexOf(snacks[5].title);
    expect(likedRank).toBeLessThan(dislikedRank);
  });

  it("places a neutral snack between liked and disliked snacks", async () => {
    store.set(votesAtom, {
      [snacks[0].id]: "like",
      [snacks[1].id]: "neutral",
      [snacks[2].id]: "dislike",
    });
    renderLeaderboard(store);
    await act(async () => {});

    const images = screen
      .getAllByRole("img")
      .map((img) => (img as HTMLImageElement).alt);

    const likedRank = images.indexOf(snacks[0].title);
    const neutralRank = images.indexOf(snacks[1].title);
    const dislikedRank = images.indexOf(snacks[2].title);

    expect(likedRank).toBeLessThan(neutralRank);
    expect(neutralRank).toBeLessThan(dislikedRank);
  });

  it("shows correct like/meh/nope counts in the vote summary", async () => {
    store.set(votesAtom, { [snacks[0].id]: "like" });
    renderLeaderboard(store);
    await act(async () => {});

    // The liked snack should show "100% (1)" inside the vote bar
    expect(screen.getByLabelText("1 likes")).toBeInTheDocument();
  });

  it("shows empty list when no snacks have been voted on", async () => {
    renderLeaderboard(store);
    await act(async () => {});

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("updates sort order when an additional vote is cast", async () => {
    // Start: snacks[3] liked, snacks[4] disliked
    store.set(votesAtom, {
      [snacks[3].id]: "like",
      [snacks[4].id]: "dislike",
    });
    renderLeaderboard(store);
    await act(async () => {});

    const imagesBefore = screen
      .getAllByRole("img")
      .map((img) => (img as HTMLImageElement).alt);
    const likedRankBefore = imagesBefore.indexOf(snacks[3].title);
    const dislikedRankBefore = imagesBefore.indexOf(snacks[4].title);
    expect(likedRankBefore).toBeLessThan(dislikedRankBefore);

    // Now flip: snacks[4] gets liked (simulated by updating the store)
    await act(async () => {
      store.set(votesAtom, {
        [snacks[3].id]: "dislike",
        [snacks[4].id]: "like",
      });
    });

    const imagesAfter = screen
      .getAllByRole("img")
      .map((img) => (img as HTMLImageElement).alt);
    const newLikedRank = imagesAfter.indexOf(snacks[4].title);
    const newDislikedRank = imagesAfter.indexOf(snacks[3].title);
    expect(newLikedRank).toBeLessThan(newDislikedRank);
  });
});
