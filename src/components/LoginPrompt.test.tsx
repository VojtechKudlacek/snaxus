import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LoginPrompt } from "./LoginPrompt";

describe("LoginPrompt", () => {
  it("renders the sign-in message when show is true", () => {
    render(<LoginPrompt show={true} />);
    expect(screen.getByTestId("login-prompt")).toBeInTheDocument();
    expect(screen.getByText("Sign in to vote!")).toBeInTheDocument();
  });

  it("does not render when show is false", () => {
    render(<LoginPrompt show={false} />);
    expect(screen.queryByTestId("login-prompt")).not.toBeInTheDocument();
  });
});
