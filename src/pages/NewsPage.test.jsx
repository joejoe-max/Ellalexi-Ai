import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import NewsPage from "./NewsPage.jsx";

const story = { id:"story-1", headline:"Government announces a new public policy", publisher:"Example Publisher", url:"https://publisher.example/story-1", sourceUrl:"https://publisher.example", publishedAt:"2026-12-20T09:00:00.000Z", snippet:"The government published details of a new policy today.", imageUrl:null };
const response = data => ({ ok:true, status:200, json:async()=>data });

describe("EllaBrief News", () => {
  afterEach(() => vi.restoreAllMocks());

  it("loads publisher stories and opens the external confirmation before leaving", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async url => String(url).includes("/feed?") ? response({ stories:[story] }) : response({ explanation:{ whatHappened:"A policy was announced.", context:"More detail was not supplied.", whyItMatters:"The policy may affect the public.", legalImplications:"No clear legal implication is established by this excerpt.", publicImpact:"Effects depend on implementation." } }));
    render(<MemoryRouter><NewsPage /></MemoryRouter>);
    fireEvent.click(await screen.findByRole("button", { name:/read ella’s explanation/i }));
    await screen.findByRole("heading", { name:"What happened" });
    fireEvent.click(screen.getByRole("button", { name:/read the original/i }));
    expect(screen.getByRole("dialog", { name:/you’re about to leave ellabrief/i })).toBeInTheDocument();
    expect(screen.getByText("publisher.example")).toBeInTheDocument();
    expect(screen.getByRole("link", { name:/visit/i })).toHaveAttribute("href", story.url);
    fireEvent.click(screen.getByRole("button", { name:/cancel/i }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });
});
