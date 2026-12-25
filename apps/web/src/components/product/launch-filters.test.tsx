import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { LaunchFilters } from "./launch-filters";

describe("LaunchFilters", () => {
  it("submits filters to /launches via GET", () => {
    render(<LaunchFilters defaultCategory="ai-tools" />);

    const form = screen.getByRole("search");
    expect(form).toHaveAttribute("action", "/launches");
    expect(form).toHaveAttribute("method", "get");
    expect(screen.getByLabelText(/search products/i)).toHaveAttribute(
      "name",
      "q",
    );
    expect(screen.getByRole("button", { name: "Apply filters" })).toHaveAttribute(
      "type",
      "submit",
    );
  });

  it("prefills the search value from the current URL state", () => {
    render(<LaunchFilters defaultValue="flowline" />);
    expect(screen.getByLabelText(/search products/i)).toHaveValue("flowline");
  });

  it("lists the approved category taxonomy", async () => {
    const user = userEvent.setup();
    render(<LaunchFilters />);

    await user.click(screen.getByLabelText("Category"));

    // Radix renders a hidden native select for form participation, so the
    // option text can appear more than once — assert presence, not uniqueness.
    expect(await screen.findAllByText("AI Tools")).not.toHaveLength(0);
    expect(screen.getAllByText("Developer Tools").length).toBeGreaterThan(0);
    expect(screen.getAllByText("No-Code").length).toBeGreaterThan(0);
  });

  it("lists pricing types for filtering", async () => {
    const user = userEvent.setup();
    render(<LaunchFilters />);

    await user.click(screen.getByLabelText("Pricing type"));

    expect(await screen.findAllByText("Freemium")).not.toHaveLength(0);
    expect(screen.getAllByText("Open source").length).toBeGreaterThan(0);
  });
});
