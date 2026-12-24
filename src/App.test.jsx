import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { readFileSync } from "node:fs";
import App from "./App.jsx";

afterEach(cleanup);

describe("EllaBrief application foundation", () => {
  it("renders the product's primary message and responsible-use boundary", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: /understand the things that matter/i })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /enter ella/i })[0]).toHaveAttribute("href", "/app");
    expect(screen.getByText(/legal clarity for everyday life/i)).toBeInTheDocument();
  });


  it("opens a separate mobile-app-style dashboard with feature cards and news preview", () => {
    render(<MemoryRouter initialEntries={["/app"]}><App /></MemoryRouter>);
    expect(screen.getByRole("heading", { name: /start with a tool/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /understand a document/i })).toHaveAttribute("href", "/upload");
    expect(screen.getAllByRole("link", { name: /legal research/i }).some(link => link.getAttribute("href") === "/legal-research")).toBe(true);
    expect(screen.getAllByRole("link", { name: /procedures/i }).some(link => link.getAttribute("href") === "/court-procedures")).toBe(true);
    expect(screen.getByRole("link", { name: /stay in the know/i })).toHaveAttribute("href", "/news");
  });


  it("explains what remains available when EllaBrief is offline", () => {
    render(<MemoryRouter initialEntries={["/offline"]}><App /></MemoryRouter>);
    expect(screen.getByRole("heading", { name: /ellaBrief, even when you’re offline/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /available on this device/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /open emergenc