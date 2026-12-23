import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "./App.jsx";

afterEach(cleanup);

describe("EllaBrief application foundation", () => {
  it("renders the product's primary message and responsible-use boundary", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: /understand what you're agreeing to/i })).toBeInTheDocument();
    expect(screen.getByText(/does not make the decision for you or replace a lawyer/i)).toBeInTheDocument();
  });

  it("opens the About page and shows the origin story and Meet Ella section", () => {
    render(<MemoryRouter initialEntries={["/about"]}><App /></MemoryRouter>);
    expect(screen.getByRole("heading", { name: /meet ella/i })).toBeInTheDocument();
    expect(screen.getByText(/startup agreement/i)).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /portrait of ella itoro gabby/i })).toHaveAttribute("src", "/FB_IMG_17956838197394767.jpg");
  });

  it("shows email delivery preferences as unavailable in Settings", () => {
    render(<MemoryRouter initialEntries={["/settings"]}><App /></MemoryRouter>);
    expect(screen.getByRole("heading", { name: /email preferences/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /daily tea email delivery unavailable/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: /weekly legal report email delivery unavailable/i })).toBeDisabled();
    expect(screen.getByText(/email delivery is coming soon/i)).toBeInTheDocument();
  });

  it.each([
    ["/ask-ella", /a clear answer starts with a question/i],
    ["/court-procedures", /know the steps.*prepare with clarity/i],
    ["/emergency", /take the next safe step/i],
  ])("opens the new standalone experience at %s", (path, heading) => {
    render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
    expect(screen.getByRole("heading", { name: heading })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name:/your question/i })).toBeInTheDocument();
    expect(screen.getByText(/no document context is attached/i)).toBeInTheDocument();
  });

  it("provides a useful not-found page for unknown routes", () => {
    render(
      <MemoryRouter initialEntries={["/unknown-route"]}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByText(/404 · PAGE NOT FOUND/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /back to ellabrief/i })).toHaveAttribute("href", "/");
  });
});
