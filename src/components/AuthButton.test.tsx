import { signInWithGoogle, signOut } from "@/hooks/useAuth";
import { userAtom } from "@/store/snackStore";
import { fireEvent, render, screen } from "@testing-library/react";
import { Provider, createStore } from "jotai";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthButton } from "./AuthButton";

vi.mock("@/hooks/useAuth", () => ({
  signInWithGoogle: vi.fn(),
  signOut: vi.fn(),
}));

function renderWithStore(
  storeOverrides?: (store: ReturnType<typeof createStore>) => void,
) {
  const store = createStore();
  if (storeOverrides) storeOverrides(store);
  return render(
    <Provider store={store}>
      <AuthButton />
    </Provider>,
  );
}

describe("AuthButton", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(window, "confirm").mockReturnValue(true);
  });

  it("shows sign-in button when user is not logged in", () => {
    renderWithStore();
    expect(
      screen.getByRole("button", { name: /sign in with google/i }),
    ).toBeInTheDocument();
  });

  it("calls signInWithGoogle when sign-in button is clicked", () => {
    renderWithStore();
    fireEvent.click(
      screen.getByRole("button", { name: /sign in with google/i }),
    );
    expect(signInWithGoogle).toHaveBeenCalledOnce();
  });

  it("shows profile button when user is logged in", () => {
    renderWithStore((store) => {
      store.set(userAtom, {
        id: "user-1",
        email: "test@example.com",
        user_metadata: {},
      } as never);
    });
    expect(
      screen.getByRole("button", { name: /sign out/i }),
    ).toBeInTheDocument();
  });

  it("calls signOut when profile button is clicked", () => {
    renderWithStore((store) => {
      store.set(userAtom, {
        id: "user-1",
        email: "test@example.com",
        user_metadata: {},
      } as never);
    });
    fireEvent.click(screen.getByRole("button", { name: /sign out/i }));
    expect(signOut).toHaveBeenCalledOnce();
  });

  it("shows user initial when no avatar URL is present", () => {
    renderWithStore((store) => {
      store.set(userAtom, {
        id: "user-1",
        email: "alice@example.com",
        user_metadata: {},
      } as never);
    });
    expect(screen.getByText("A")).toBeInTheDocument();
  });
});
