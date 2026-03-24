import { snacks } from "@/data/snacks";
import { userAtom, votesAtom } from "@/store/snackStore";
import type { User } from "@supabase/supabase-js";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { Provider, createStore } from "jotai";
import { describe, expect, it, vi } from "vitest";
import { Leaderboard } from "./Leaderboard";

const mockDelete = vi.fn(() => ({
  eq: vi.fn(() => Promise.resolve({ error: null })),
}));

vi.mock("@/lib/supabase", () => ({
  supabase: {
    from: vi.fn(() => ({
      select: vi.fn(() => Promise.resolve({ data: [], error: null })),
      delete: mockDelete,
    })),
  },
}));

const fakeUser = { id: "user-1", email: "test@dnanexus.com" } as User;

function renderWithStore(store = createStore()) {
  return render(
    <Provider store={store}>
      <Leaderboard />
    </Provider>,
  );
}

describe("Leaderboard", () => {
  it("renders only snacks with votes", async () => {
    const store = createStore();
    store.set(votesAtom, { [snacks[0].id]: "like" });
    renderWithStore(store);
    await act(async () => {});
    expect(screen.getByText(snacks[0].title)).toBeInTheDocument();
    expect(screen.queryByText(snacks[1].title)).not.toBeInTheDocument();
  });

  it("does not show rank numbers", async () => {
    renderWithStore();
    await act(async () => {});
    // rank numbers were removed from the UI
    expect(screen.queryByText("1")).not.toBeInTheDocument();
  });

  it("shows empty list when no snack has been voted on", async () => {
    renderWithStore();
    await act(async () => {});
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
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

  it("does not show reset button when user is not logged in", async () => {
    const store = createStore();
    store.set(votesAtom, { [snacks[0].id]: "like" });
    renderWithStore(store);
    await act(async () => {});

    expect(screen.queryByText("Reset my votes")).not.toBeInTheDocument();
  });

  it("does not show reset button when user is logged in but has no votes", async () => {
    const store = createStore();
    store.set(userAtom, fakeUser);
    renderWithStore(store);
    await act(async () => {});

    expect(screen.queryByText("Reset my votes")).not.toBeInTheDocument();
  });

  it("shows reset button when user is logged in and has votes", async () => {
    const store = createStore();
    store.set(userAtom, fakeUser);
    store.set(votesAtom, { [snacks[0].id]: "like" });
    renderWithStore(store);
    await act(async () => {});

    expect(screen.getByText("Reset my votes")).toBeInTheDocument();
  });

  it("clears votes when reset button is clicked", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const store = createStore();
    store.set(userAtom, fakeUser);
    store.set(votesAtom, { [snacks[0].id]: "like" });
    renderWithStore(store);
    await act(async () => {});

    fireEvent.click(screen.getByText("Reset my votes"));
    await act(async () => {});

    expect(store.get(votesAtom)).toEqual({});
  });
});
