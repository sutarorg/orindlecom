import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { PublicShell } from "./public-shell";

describe("PublicShell", () => {
  it("renders the header, main content landmark and footer", () => {
    render(
      <PublicShell>
        <p>page content</p>
      </PublicShell>,
    );

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    expect(screen.getByText("page content")).toBeInTheDocument();
  });

  it("keeps header and footer inside the central column beside the rails", () => {
    const { container } = render(
      <PublicShell>
        <p>content</p>
      </PublicShell>,
    );

    const header = screen.getByRole("banner");
    const main = screen.getByRole("main");
    const footer = screen.getByRole("contentinfo");

    // All three share one central wrapper, so the rails never overlap them.
    expect(header.parentElement).toBe(main.parentElement);
    expect(footer.parentElement).toBe(main.parentElement);

    const rails = container.querySelectorAll("aside[aria-label$='advertising rail']");
    expect(rails).toHaveLength(2);
  });

  it("offers a skip link to the main content", () => {
    render(
      <PublicShell>
        <p>content</p>
      </PublicShell>,
    );
    expect(screen.getByRole("link", { name: /skip to main content/i })).toHaveAttribute(
      "href",
      "#main-content",
    );
  });

  it("can render without ad rails for focused flows", () => {
    const { container } = render(
      <PublicShell rails={false}>
        <p>focused</p>
      </PublicShell>,
    );
    expect(
      container.querySelector("aside[aria-label$='advertising rail']"),
    ).not.toBeInTheDocument();
  });
});
