import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EmptyState } from "./EmptyState";

describe("EmptyState", () => {
  it("renders the heading", () => {
    render(<EmptyState />);
    expect(screen.getByText("All done!")).toBeInTheDocument();
  });

  it("renders the subtext", () => {
    render(<EmptyState />);
    expect(
      screen.getByText(/You've rated every snack/),
    ).toBeInTheDocument();
  });

  it("renders the trophy emoji", () => {
    render(<EmptyState />);
    expect(
      screen.getByRole("img", { name: "trophy" }),
    ).toBeInTheDocument();
  });

  it("has the correct test id", () => {
    render(<EmptyState />);
    expect(screen.getByTestId("empty-state")).toBeInTheDocument();
  });
});
