import { snacks } from "@/data/snacks";
import { votesAtom } from "@/store/snackStore";
import { act, renderHook } from "@testing-library/react";
import { Provider, createStore } from "jotai";
import { type ReactNode, createElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useLeaderboard } from "./useLeaderboard";

const mockSelect = vi.fn();

vi.mock("@/lib/supabase", () => ({
  supabase: {
    from: vi.fn(() => ({
      select: mockSelect,
    })),
  },
}));

function makeWrapper(store: ReturnType<typeof createStore>) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return createElement(Provider, { store }, children);
  };
}

describe("useLeaderboard", () => {
  let store: ReturnType<typeof createStore>;

  beforeEach(() => {
    store = createStore();
    vi.clearAllMocks();
    mockSelect.mockResolvedValue({ data: [], error: null });
  });

  it("returns scores for all snacks", async () => {
    const { result } = renderHook(() => useLeaderboard(), {
      wrapper: makeWrapper(store),
    });

    await act(async () => {});
    expect(result.current.scores).toHaveLength(snacks.length);
  });

  it("starts loading and sets loading to false after fetch", async () => {
    const { result } = renderHook(() => useLeaderboard(), {
      wrapper: makeWrapper(store),
    });

    expect(result.current.loading).toBe(true);
    await act(async () => {});
    expect(result.current.loading).toBe(false);
  });

  it("falls back to local votes when Supabase returns empty", async () => {
    mockSelect.mockResolvedValue({ data: [], error: null });
    store.set(votesAtom, { [snacks[0].id]: "like" });

    const { result } = renderHook(() => useLeaderboard(), {
      wrapper: makeWrapper(store),
    });

    await act(async () => {});
    const top = result.current.scores[0];
    expect(top.id).toBe(snacks[0].id);
    expect(top.likes).toBe(1);
  });

  it("aggregates votes from Supabase when data is present", async () => {
    mockSelect.mockResolvedValue({
      data: [
        { snack_id: snacks[0].id, vote_type: "like" },
        { snack_id: snacks[0].id, vote_type: "like" },
        { snack_id: snacks[1].id, vote_type: "dislike" },
      ],
      error: null,
    });

    const { result } = renderHook(() => useLeaderboard(), {
      wrapper: makeWrapper(store),
    });

    await act(async () => {});
    const top = result.current.scores[0];
    expect(top.id).toBe(snacks[0].id);
    expect(top.likes).toBe(2);
    expect(top.total).toBe(2);
  });

  it("places snacks with no votes after snacks with votes", async () => {
    mockSelect.mockResolvedValue({
      data: [{ snack_id: snacks[1].id, vote_type: "like" }],
      error: null,
    });

    const { result } = renderHook(() => useLeaderboard(), {
      wrapper: makeWrapper(store),
    });

    await act(async () => {});
    const positions = result.current.scores.map((s) => s.id);
    const votedIndex = positions.indexOf(snacks[1].id);
    const unvotedIndex = positions.indexOf(snacks[0].id);
    expect(votedIndex).toBeLessThan(unvotedIndex);
  });

  it("places higher-scored snack first when using Supabase data", async () => {
    mockSelect.mockResolvedValue({
      data: [
        { snack_id: snacks[2].id, vote_type: "like" },
        { snack_id: snacks[3].id, vote_type: "dislike" },
      ],
      error: null,
    });

    const { result } = renderHook(() => useLeaderboard(), {
      wrapper: makeWrapper(store),
    });

    await act(async () => {});
    const positions = result.current.scores.map((s) => s.id);
    expect(positions.indexOf(snacks[2].id)).toBeLessThan(
      positions.indexOf(snacks[3].id),
    );
  });
});
