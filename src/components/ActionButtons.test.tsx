import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ActionButtons } from "./ActionButtons";

describe("ActionButtons", () => {
  it("renders all three buttons", () => {
    render(<ActionButtons onSwipe={vi.fn()} />);
    expect(screen.getByTestId("btn-dislike")).toBeInTheDocument();
    expect(screen.getByTestId("btn-neutral")).toBeInTheDocument();
    expect(screen.getByTestId("btn-like")).toBeInTheDocument();
  });

  it("calls onSwipe with 'like' when like button is clicked", () => {
    const onSwipe = vi.fn();
    render(<ActionButtons onSwipe={onSwipe} />);
    fireEvent.click(screen.getByTestId("btn-like"));
    expect(onSwipe).toHaveBeenCalledWith("like");
  });

  it("calls onSwipe with 'dislike' when dislike button is clicked", () => {
    const onSwipe = vi.fn();
    render(<ActionButtons onSwipe={onSwipe} />);
    fireEvent.click(screen.getByTestId("btn-dislike"));
    expect(onSwipe).toHaveBeenCalledWith("dislike");
  });

  it("calls onSwipe with 'neutral' when neutral button is clicked", () => {
    const onSwipe = vi.fn();
    render(<ActionButtons onSwipe={onSwipe} />);
    fireEvent.click(screen.getByTestId("btn-neutral"));
    expect(onSwipe).toHaveBeenCalledWith("neutral");
  });

  it("disables buttons when disabled prop is true", () => {
    render(<ActionButtons onSwipe={vi.fn()} disabled />);
    expect(screen.getByTestId("btn-like")).toBeDisabled();
    expect(screen.getByTestId("btn-dislike")).toBeDisabled();
    expect(screen.getByTestId("btn-neutral")).toBeDisabled();
  });
});
