import { snacks } from "@/data/snacks";
import { userAtom, votesAtom, votesLoadingAtom } from "@/store/snackStore";
import type { User } from "@supabase/supabase-js";
import { act, render, screen } from "@testing-library/react";
import { Provider, createStore } from "jotai";
import { describe, expect, it } from "vitest";
import { CardStack } from "./CardStack";

function renderWithStore(store = createStore()) {
  store.set(votesLoadingAtom, false);
  return render(
    <Provider store={store}>
      <CardStack />
    </Provider>,
  );
}

describe("CardStack", () => {
  it("renders the first snack's title", () => {
    renderWithStore();
    expect(screen.getByText(snacks[0].title)).toBeInTheDocument();
  });

  it("shows the card-stack container", () => {
    renderWithStore();
    expect(screen.getByTestId("card-stack")).toBeInTheDocument();
  });

  it("advances to next snack after voting on the first", async () => {
    const store = createStore();
    renderWithStore(store);

    await act(async () => {
      store.set(votesAtom, { [snacks[0].id]: "like" });
    });

    expect(screen.getByText(snacks[1].title)).toBeInTheDocument();
    expect(screen.queryByText(snacks[0].title)).not.toBeInTheDocument();
  });

  it("shows login prompt when swiping while not logged in", async () => {
    const store = createStore();
    renderWithStore(store);

    // No user set — userAtom defaults to null
    const actionButton = screen.getByLabelText("Like");
    await act(async () => {
      actionButton.click();
    });

    expect(screen.getByTestId("login-prompt")).toBeInTheDocument();
    expect(screen.getByText("Sign in to vote!")).toBeInTheDocument();
  });

  it("does not show login prompt when logged in", async () => {
    const store = createStore();
    store.set(userAtom, { id: "user-1", email: "test@example.com" } as User);
    renderWithStore(store);

    expect(screen.queryByTestId("login-prompt")).not.toBeInTheDocument();
  });

  it("renders nothing when all snacks are voted on", async () => {
    const store = createStore();
    const allVotes = Object.fromEntries(
      snacks.map((s) => [s.id, "like" as const]),
    );
    store.set(votesAtom, allVotes);

    renderWithStore(store);

    expect(screen.queryByTestId("card-stack")).not.toBeInTheDocument();
  });
});
