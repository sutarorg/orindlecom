import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { PublicHeader } from "./public-header";

describe("PublicHeader", () => {
  it("renders the brand, primary navigation and account actions", () => {
    render(<PublicHeader />);

    expect(screen.getByRole("link", { name: "ORINDLE home" })).toHaveAttribute(
      "href",
      "/",
    );

    for (const [label, href] of [
      ["Launches", "/launches"],
      ["Categories", "/categories"],
      ["Advertise", "/advertise"],
      ["Pricing", "/pricing"],
      ["Guides", "/guides"],
    ] as const) {
      expect(screen.getByRole("link", { name: label })).toHaveAttribute(
        "href",
        href,
      );
    }

    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute(
      "href",
      "/login",
    );
    expect(screen.getByRole("link", { name: "Launch now" })).toHaveAttribute(
      "href",
      "/submit",
    );
  });

  it("search form submits to /launches via GET with a q parameter", () => {
    render(<PublicHeader />);

    const form = screen.getByRole("search");
    expect(form).toHaveAttribute("action", "/launches");
    expect(form).toHaveAttribute("method", "get");
    expect(screen.getByLabelText(/search products/i)).toHaveAttribute(
      "name",
      "q",
    );
  });

  it("exposes a keyboard-accessible mobile menu trigger", () => {
    render(<PublicHeader />);
    const trigger = screen.getByRole("button", { name: "Open navigation menu" });
    expect(trigger).toHaveAttribute("type", "button");
  });

  it("keeps the desktop nav and the mobile trigger mutually exclusive by breakpoint", () => {
    const { container } = render(<PublicHeader />);
    const nav = container.querySelector('nav[aria-label="Primary"]');
    expect(nav).toHaveClass("hidden");
    expect(nav).toHaveClass("md:flex");
    const trigger = screen.getByRole("button", { name: "Open navigation menu" });
    expect(trigger.className).toContain("md:hidden");
  });
});
