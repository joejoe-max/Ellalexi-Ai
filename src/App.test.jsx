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
    expect(screen.getByText(/more than a document explainer/i)).toBeInTheDocument();
  });


  it("opens a separate mobile-app-style dashboard with feature cards and news preview", () => {
    render(<MemoryRouter initialEntries={["/app"]}><App /></MemoryRouter>);
    expect(screen.getByRole("heading", { name: /choose where to begin/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /document explainer/i })).toHaveAttribute("href", "/upload");
    expect(screen.getByRole("link", { name: /legal research/i })).toHaveAttribute("href", "/legal-research");
    expect(screen.getByRole("link", { name: /court procedures/i })).toHaveAttribute("href", "/court-procedures");
    expect(screen.getByRole("link", { name: /read daily tea/i })).toHaveAttribute("href", "/news");
    expect(screen.getByRole("link", { name: /offline mode/i })).toHaveAttribute("href", "/offline");
  });


  it("explains what remains available when EllaBrief is offline", () => {
    render(<MemoryRouter initialEntries={["/offline"]}><App /></MemoryRouter>);
    expect(screen.getByRole("heading", { name: /ellaBrief, even when you’re offline/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /available on this device/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /open emergency mode/i })).toHaveAttribute("href", "/emergency");
  });

  it("opens the dedicated Legal Research page", () => {
    render(<MemoryRouter initialEntries={["/legal-research"]}><App /></MemoryRouter>);
    expect(screen.getByRole("heading", { name: /find the law behind the question/i })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: /what are you researching/i })).toBeInTheDocument();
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


  it("shows the Know Your Rights topics", () => {
    render(<MemoryRouter initialEntries={["/rights"]}><App /></MemoryRouter>);
    expect(screen.getByRole("heading", { name: /know where you stand/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /tenants & landlords/i })).toBeInTheDocument();
  });

  it("shows the Weekly Legal Report page", () => {
    render(<MemoryRouter initialEntries={["/weekly-report"]}><App /></MemoryRouter>);
    expect(screen.getByRole("heading", { name: /what changed.*why it matters/i })).toBeInTheDocument();
  });


  it("ships an installable PWA manifest with app icons and standalone display", () => {
    const manifest = JSON.parse(readFileSync("public/manifest.webmanifest", "utf8"));
    expect(manifest.name).toMatch(/EllaBrief/);
    expect(manifest.display).toBe("standalone");
    expect(manifest.start_url).toBe("/app");
    expect(manifest.icons.some(icon => icon.sizes === "192x192")).toBe(true);
    expect(manifest.icons.some(icon => icon.sizes === "512x512")).toBe(true);
  });

  it("keeps the offline emergency quick guide in the app shell", () => {
    render(<MemoryRouter initialEntries={["/emergency"]}><App /></MemoryRouter>);
    expect(screen.getByText(/quick guide · available offline/i)).toBeInTheDocument();
    expect(screen.getAllByText(/immediate danger/i).length).toBeGreaterThan(0);
  });

  it("provides a useful not-found page for unknown routes", () => {
    render(
      <MemoryRouter initialEntries={["/unknown-route"]}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByText(/404 · PAGE NOT FOUND/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /back to ellabrief/i })).toHaveAttribute("href", "/app");
  });
});
