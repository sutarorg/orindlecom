import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { Pagination } from "./pagination";

describe("Pagination", () => {
  it("renders nothing for a single page", () => {
    const { container } = render(
      <Pagination page={1} totalPages={1} basePath="/launches" />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("marks the current page and keeps filters in the URLs", () => {
    render(
      <Pagination
        page={2}
        totalPages={5}
        basePath="/launches"
        params={{ q: "ai", sort: "trending" }}
      />,
    );

    // Page 1 is the default and therefore carries no page parameter.
    expect(screen.getByRole("link", { name: "1" })).toHaveAttribute(
      "href",
      "/launches?q=ai&sort=trending",
    );
    expect(screen.getByRole("link", { name: "3" })).toHaveAttribute(
      "href",
      "/launches?q=ai&sort=trending&page=3",
    );
    expect(screen.getByRole("button", { name: "2" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("disables previous on the first page and next on the last page", () => {
    const { rerender } = render(
      <Pagination page={1} totalPages={3} basePath="/launches" />,
    );
    expect(screen.getByText("Previous")).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("link", { name: /Next/ })).toBeInTheDocument();

    rerender(<Pagination page={3} totalPages={3} basePath="/launches" />);
    expect(screen.getByText("Next")).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("link", { name: /Previous/ })).toBeInTheDocument();
  });
});
