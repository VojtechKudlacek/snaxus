import { userAtom, votesAtom } from "@/store/snackStore";
import type { User } from "@supabase/supabase-js";
import { act, renderHook } from "@testing-library/react";
import { Provider, createStore } from "jotai";
import { type ReactNode, createElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useVotes } from "./useVotes";

vi.mock("@/lib/supabase", () => ({
  supabase: {
    from: vi.fn(() => ({
      upsert: vi.fn(() => Promise.resolve({ error: null })),
    })),
  },
}));

function makeWrapper(store: ReturnType<typeof createStore>) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return createElement(Provider, { store }, children);
  };
}

const allowedUser = {
  id: "user-1",
  email: "test@dnanexus.com",
} as User;

const disallowedUser = {
  id: "user-2",
  email: "test@gmail.com",
} as User;

const testAccountUser = {
  id: "user-3",
  email: "vkudlacek98@gmail.com",
} as User;

describe("useVotes", () => {
  let store: ReturnType<typeof createStore>;

  beforeEach(() => {
    store = createStore();
    vi.clearAllMocks();
  });

  it("returns not_logged_in error when user is null", async () => {
    const { result } = renderHook(() => useVotes(), {
      wrapper: makeWrapper(store),
    });

    let success = true;
    await act(async () => {
      success = await result.current.submitVote("snack-1", "like");
    });

    expect(success).toBe(false);
    expect(result.current.voteError).toBe("not_logged_in");
    expect(store.get(votesAtom)).toEqual({});
  });

  it("returns not_allowed error for non-whitelisted email", async () => {
    store.set(userAtom, disallowedUser);
    const { result } = renderHook(() => useVotes(), {
      wrapper: makeWrapper(store),
    });

    let success = true;
    await act(async () => {
      success = await result.current.submitVote("snack-1", "like");
    });

    expect(success).toBe(false);
    expect(result.current.voteError).toBe("not_allowed");
    expect(store.get(votesAtom)).toEqual({});
  });

  it("allows voting for @dnanexus.com email", async () => {
    store.set(userAtom, allowedUser);
    const { result } = renderHook(() => useVotes(), {
      wrapper: makeWrapper(store),
    });

    let success = false;
    await act(async () => {
      success = await result.current.submitVote("snack-1", "like");
    });

    expect(success).toBe(true);
    expect(result.current.voteError).toBeNull();
    expect(store.get(votesAtom)).toEqual({ "snack-1": "like" });
  });

  it("allows voting for the whitelisted test account", async () => {
    store.set(userAtom, testAccountUser);
    const { result } = renderHook(() => useVotes(), {
      wrapper: makeWrapper(store),
    });

    let success = false;
    await act(async () => {
      success = await result.current.submitVote("snack-1", "dislike");
    });

    expect(success).toBe(true);
    expect(store.get(votesAtom)).toEqual({ "snack-1": "dislike" });
  });

  it("rolls back optimistic update on supabase error", async () => {
    const { supabase } = await import("@/lib/supabase");
    vi.mocked(supabase.from).mockReturnValueOnce({
      upsert: vi.fn(() => Promise.resolve({ error: new Error("DB error") })),
    } as unknown as ReturnType<typeof supabase.from>);

    store.set(userAtom, allowedUser);
    const { result } = renderHook(() => useVotes(), {
      wrapper: makeWrapper(store),
    });

    let success = true;
    await act(async () => {
      success = await result.current.submitVote("snack-1", "like");
    });

    expect(success).toBe(false);
    expect(result.current.voteError).toBe("submit_failed");
    expect(store.get(votesAtom)).toEqual({});
  });
});
