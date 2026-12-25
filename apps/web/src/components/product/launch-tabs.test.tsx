import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { LaunchTabs } from "./launch-tabs";

describe("LaunchTabs", () => {
  it("renders all four sort modes with defined semantics", () => {
    render(<LaunchTabs active="newest" basePath="/launches" />);

    for (const label of ["This week", "New", "Popular", "Trending"]) {
      expect(screen.getByRole("tab", { name: label })).toBeInTheDocument();
    }
  });

  it("marks the active mode for assistive technology", () => {
    render(<LaunchTabs active="trending" basePath="/launches" />);
    expect(screen.getByRole("tab", { name: "Trending" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByRole("tab", { name: "New" })).toHaveAttribute(
      "aria-selected",
      "false",
    );
  });

  it("builds shareable URLs and drops the default sort parameter", () => {
    render(
      <LaunchTabs
        active="newest"
        basePath="/launches"
        params={{ q: "analytics", pricing: "freemium" }}
      />,
    );

    expect(screen.getByRole("tab", { name: "Trending" })).toHaveAttribute(
      "href",
      "/launches?q=analytics&pricing=freemium&sort=trending",
    );
    // "newest" is the default, so it is omitted from the URL.
    expect(screen.getByRole("tab", { name: "New" })).toHaveAttribute(
      "href",
      "/launches?q=analytics&pricing=freemium",
    );
  });
});
