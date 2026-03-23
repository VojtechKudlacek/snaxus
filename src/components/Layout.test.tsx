import { render, screen } from "@testing-library/react";
import { Layout } from "./Layout";

describe("Layout", () => {
  it("renders the Snaxus header title", () => {
    render(
      <Layout>
        <div>content</div>
      </Layout>,
    );
    expect(screen.getByRole("heading", { name: "Snaxus" })).toBeInTheDocument();
  });

  it("renders children inside main", () => {
    render(
      <Layout>
        <p>test content</p>
      </Layout>,
    );
    expect(screen.getByText("test content")).toBeInTheDocument();
  });
});
