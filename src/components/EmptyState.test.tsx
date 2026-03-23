import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EmptyState } from "./EmptyState";

describe("EmptyState", () => {
  it("renders the heading", () => {
    render(<EmptyState />);
    expect(screen.getByText("You've voted on everything!")).toBeInTheDocument();
  });

  it("renders the subtext", () => {
    render(<EmptyState />);
    expect(
      screen.getByText("Check the leaderboard to see the results."),
    ).toBeInTheDocument();
  });

  it("renders the party popper emoji", () => {
    render(<EmptyState />);
    expect(
      screen.getByRole("img", { name: "party popper" }),
    ).toBeInTheDocument();
  });

  it("has the correct test id", () => {
    render(<EmptyState />);
    expect(screen.getByTestId("empty-state")).toBeInTheDocument();
  });
});
