import type { Snack } from "@/types/snack";
import { act, render, screen } from "@testing-library/react";
import { useRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { SwipeCard, type SwipeCardHandle } from "./SwipeCard";

const mockSnack: Snack = {
  id: "test_snack",
  title: "Test Snack",
  image: "/images/test.png",
};

describe("SwipeCard", () => {
  it("renders snack image", () => {
    render(<SwipeCard snack={mockSnack} onVote={vi.fn()} />);
    expect(screen.getByAltText("Test Snack")).toBeInTheDocument();
  });

  it("renders snack image with correct alt text", () => {
    render(<SwipeCard snack={mockSnack} onVote={vi.fn()} />);
    const img = screen.getByAltText("Test Snack") as HTMLImageElement;
    expect(img).toBeInTheDocument();
    expect(img.src).toContain("/images/test.png");
  });

  it("has swipe-card test id", () => {
    render(<SwipeCard snack={mockSnack} onVote={vi.fn()} />);
    expect(screen.getByTestId("swipe-card")).toBeInTheDocument();
  });

  it("exposes swipe handle via ref", () => {
    function Wrapper() {
      const ref = useRef<SwipeCardHandle>(null);
      return <SwipeCard snack={mockSnack} onVote={vi.fn()} ref={ref} />;
    }
    render(<Wrapper />);
    expect(screen.getByTestId("swipe-card")).toBeInTheDocument();
  });

  it("calls onVote when swipe is triggered via ref", async () => {
    const onVote = vi.fn();

    function Wrapper() {
      const ref = useRef<SwipeCardHandle>(null);
      return (
        <div>
          <SwipeCard snack={mockSnack} onVote={onVote} ref={ref} />
          <button type="button" onClick={() => ref.current?.swipe("like")}>
            Swipe Like
          </button>
        </div>
      );
    }

    render(<Wrapper />);

    await act(async () => {
      screen.getByText("Swipe Like").click();
      // Allow animation promise to settle
      await new Promise((resolve) => setTimeout(resolve, 500));
    });

    expect(onVote).toHaveBeenCalledWith("like");
  });
});
