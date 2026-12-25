import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { ProductActions } from "./product-actions";
import { envelopeResponse, stubFetch } from "@/test-utils";

const product = {
  id: "p1",
  slug: "flowline",
  name: "Flowline",
  websiteUrl: "https://example.com/flowline",
  upvoteCount: 42,
};

describe("ProductActions", () => {
  it("links to the real product website", () => {
    render(<ProductActions product={product} session={null} />);
    const visit = screen.getByRole("link", { name: /visit website/i });
    expect(visit).toHaveAttribute("href", product.websiteUrl);
    expect(visit).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("does not call the vote endpoint when signed out", async () => {
    const user = userEvent.setup();
    const fetchMock = stubFetch(() => envelopeResponse({ ok: true }));
    render(<ProductActions product={product} session={null} />);

    await user.click(screen.getByRole("button", { name: /upvote/i }));
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("records an upvote for a signed-in viewer", async () => {
    const user = userEvent.setup();
    const fetchMock = stubFetch(() => envelopeResponse({ upvoteCount: 43 }));
    render(
      <ProductActions product={product} session={{ userId: "u1" }} />,
    );

    await user.click(screen.getByRole("button", { name: /upvote/i }));
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/votes",
      expect.objectContaining({ method: "POST" }),
    );
    expect(screen.getByRole("button", { name: /upvote/i })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("does not call the bookmark endpoint when signed out", async () => {
    const user = userEvent.setup();
    const fetchMock = stubFetch(() => envelopeResponse({ ok: true }));
    render(<ProductActions product={product} session={null} />);

    await user.click(screen.getByRole("button", { name: /bookmark/i }));
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("bookmarks for a signed-in viewer", async () => {
    const user = userEvent.setup();
    const fetchMock = stubFetch(() => envelopeResponse({ bookmarked: true }));
    render(
      <ProductActions product={product} session={{ userId: "u1" }} />,
    );

    await user.click(screen.getByRole("button", { name: /bookmark/i }));
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/bookmarks/p1",
      expect.objectContaining({ method: "POST" }),
    );
    expect(screen.getByRole("button", { name: /saved/i })).toBeInTheDocument();
  });

  it("exposes a discoverable report control", () => {
    render(<ProductActions product={product} session={null} />);
    const report = screen.getByRole("link", { name: /report/i });
    expect(report.getAttribute("href")).toContain("Report%20product%3A%20Flowline");
  });
});
