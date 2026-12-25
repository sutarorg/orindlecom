import { describe, expect, it } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { SubmitFlow } from "./submit-flow";
import { envelopeResponse, notConnectedResponse, stubFetch } from "@/test-utils";

describe("SubmitFlow", () => {
  it("starts on the URL stage and requires a website", async () => {
    const user = userEvent.setup();
    stubFetch(() => notConnectedResponse());
    render(<SubmitFlow />);

    expect(
      screen.getByRole("heading", { name: /start with your product website/i }),
    ).toBeInTheDocument();

    await user.type(
      screen.getByLabelText(/product website url/i),
      "https://example.com/product",
    );
    await user.click(screen.getByRole("button", { name: /analyze my website/i }));

    // Analyzer not connected → honest fallback to manual entry.
    expect(
      await screen.findByText(/analyzer is not connected/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /review your listing/i }),
    ).toBeInTheDocument();
  });

  it("blocks the preview step until required fields are valid", async () => {
    const user = userEvent.setup();
    stubFetch(() => notConnectedResponse());
    render(<SubmitFlow />);

    await user.type(
      screen.getByLabelText(/product website url/i),
      "https://example.com/product",
    );
    await user.click(screen.getByRole("button", { name: /analyze my website/i }));
    await screen.findByRole("heading", { name: /review your listing/i });

    const continueButton = screen.getByRole("button", {
      name: /continue to preview/i,
    });
    expect(continueButton).toBeDisabled();

    await user.type(screen.getByLabelText(/product name/i), "Example Product");
    await user.type(
      screen.getByLabelText(/^tagline/i),
      "A clear one-line promise",
    );
    await user.type(
      screen.getByLabelText(/^description/i),
      "A description long enough to satisfy validation rules.",
    );
    await user.click(screen.getByLabelText(/^category/i));
    await user.click(await screen.findByText("Productivity"));

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /continue to preview/i }),
      ).not.toBeDisabled();
    });
  });

  it("shows validation messages for invalid fields", async () => {
    const user = userEvent.setup();
    stubFetch(() => notConnectedResponse());
    render(<SubmitFlow />);

    await user.type(
      screen.getByLabelText(/product website url/i),
      "https://example.com/product",
    );
    await user.click(screen.getByRole("button", { name: /analyze my website/i }));
    await screen.findByRole("heading", { name: /review your listing/i });

    await user.type(screen.getByLabelText(/product name/i), "A");
    await user.tab();

    expect(
      (await screen.findAllByText(/at least 2 character|>=2|too small/i)).length,
    ).toBeGreaterThan(0);
  });

  it("publishes through the typed endpoint and reports the result honestly", async () => {
    const user = userEvent.setup();
    const fetchMock = stubFetch((url) => {
      if (url === "/api/ai/analyze") return notConnectedResponse();
      if (url === "/api/products") {
        return envelopeResponse(
          { id: "p1", slug: "example-product", publicUrl: "/launches/example-product", publishedAt: new Date().toISOString() },
          null,
          201,
        );
      }
      return notConnectedResponse();
    });
    render(<SubmitFlow />);

    await user.type(
      screen.getByLabelText(/product website url/i),
      "https://example.com/product",
    );
    await user.click(screen.getByRole("button", { name: /analyze my website/i }));
    await screen.findByRole("heading", { name: /review your listing/i });

    await user.type(screen.getByLabelText(/product name/i), "Example Product");
    await user.type(
      screen.getByLabelText(/^tagline/i),
      "A clear one-line promise",
    );
    await user.type(
      screen.getByLabelText(/^description/i),
      "A description long enough to satisfy validation rules.",
    );
    await user.click(screen.getByLabelText(/^category/i));
    await user.click(await screen.findByText("Productivity"));
    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /continue to preview/i }),
      ).not.toBeDisabled();
    });

    await user.click(screen.getByRole("button", { name: /continue to preview/i }));
    expect(
      await screen.findByRole("heading", { name: /preview your listing/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /publish now/i }));
    expect(
      await screen.findByRole("heading", { name: /your product is live/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /view your listing/i })).toHaveAttribute(
      "href",
      "/launches/example-product",
    );
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/products",
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("keeps the draft when publishing is not connected", async () => {
    const user = userEvent.setup();
    stubFetch((url) => {
      if (url === "/api/ai/analyze") return notConnectedResponse();
      return notConnectedResponse("Publishing is not connected.");
    });
    render(<SubmitFlow />);

    await user.type(
      screen.getByLabelText(/product website url/i),
      "https://example.com/product",
    );
    await user.click(screen.getByRole("button", { name: /analyze my website/i }));
    await screen.findByRole("heading", { name: /review your listing/i });

    await user.type(screen.getByLabelText(/product name/i), "Example Product");
    await user.type(
      screen.getByLabelText(/^tagline/i),
      "A clear one-line promise",
    );
    await user.type(
      screen.getByLabelText(/^description/i),
      "A description long enough to satisfy validation rules.",
    );
    await user.click(screen.getByLabelText(/^category/i));
    await user.click(await screen.findByText("Productivity"));
    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /continue to preview/i }),
      ).not.toBeDisabled();
    });
    await user.click(screen.getByRole("button", { name: /continue to preview/i }));
    await screen.findByRole("heading", { name: /preview your listing/i });

    await user.click(screen.getByRole("button", { name: /publish now/i }));

    // Still on the preview step: nothing was published.
    expect(
      screen.getByRole("heading", { name: /preview your listing/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: /your product is live/i }),
    ).not.toBeInTheDocument();
  });
});
