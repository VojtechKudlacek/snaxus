import { fireEvent, render, screen } from "@testing-library/react";
import { App } from "./App";

test("renders app", () => {
  render(<App />);
  expect(screen.getByLabelText("Show leaderboard")).toBeInTheDocument();
});

test("shows card stack view by default", () => {
  render(<App />);
  expect(screen.getByLabelText("Show leaderboard")).toBeInTheDocument();
});

test("toggles to leaderboard view on button click", () => {
  render(<App />);
  const toggleBtn = screen.getByLabelText("Show leaderboard");
  fireEvent.click(toggleBtn);
  expect(screen.getByLabelText("Show cards")).toBeInTheDocument();
});

test("toggles back to card stack view from leaderboard", () => {
  render(<App />);
  fireEvent.click(screen.getByLabelText("Show leaderboard"));
  fireEvent.click(screen.getByLabelText("Show cards"));
  expect(screen.getByLabelText("Show leaderboard")).toBeInTheDocument();
});
