import { snacks } from "@/data/snacks";
import { votesAtom } from "@/store/snackStore";
import { act, render, screen } from "@testing-library/react";
import { Provider, createStore } from "jotai";
import { describe, expect, it } from "vitest";
import { CardStack } from "./CardStack";

function renderWithStore(store = createStore()) {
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
