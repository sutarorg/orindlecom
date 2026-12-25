import { describe, expect, it, vi } from "vitest";
import { render, screen, act } from "@testing-library/react";

import type { AdCreative } from "@orindle/shared";

import { AdRotationControls, HouseAdCard, useAdRotation } from "./ad-rotator";

const pool: AdCreative[] = [
  {
    id: "a1",
    placementType: "sidebar",
    brandName: "Alpha",
    headline: "First creative",
    description: "",
    destinationUrl: "https://example.com/a",
    logoUrl: null,
  },
  {
    id: "a2",
    placementType: "sidebar",
    brandName: "Beta",
    headline: "Second creative",
    description: "",
    destinationUrl: "https://example.com/b",
    logoUrl: null,
  },
];

function Harness({ intervalMs = 1000 }: { intervalMs?: number }) {
  const rotation = useAdRotation(pool, intervalMs);

  return (
    <div>
      <p data-testid="creative">{rotation.creative?.brandName ?? "unsold"}</p>
      <p data-testid="paused">{String(rotation.paused)}</p>
      <AdRotationControls
        paused={rotation.paused}
        onTogglePause={rotation.togglePaused}
        onNext={rotation.next}
        label="test rail"
      />
    </div>
  );
}

describe("useAdRotation", () => {
  it("starts on the offset creative and advances on next()", () => {
    render(<Harness />);
    expect(screen.getByTestId("creative")).toHaveTextContent("Alpha");

    act(() => {
      screen.getByRole("button", { name: "Next test rail creative" }).click();
    });
    expect(screen.getByTestId("creative")).toHaveTextContent("Beta");
  });

  it("pauses automatically and does not advance while paused", async () => {
    vi.useFakeTimers();
    try {
      render(<Harness intervalMs={100} />);
      expect(screen.getByTestId("creative")).toHaveTextContent("Alpha");

      act(() => {
        screen.getByRole("button", { name: "Pause test rail rotation" }).click();
      });
      expect(screen.getByTestId("paused")).toHaveTextContent("true");

      await act(async () => {
        await vi.advanceTimersByTimeAsync(350);
      });
      expect(screen.getByTestId("creative")).toHaveTextContent("Alpha");
    } finally {
      vi.useRealTimers();
    }
  });

  it("advances automatically while running", async () => {
    vi.useRealTimers();
    render(<Harness intervalMs={60} />);
    expect(screen.getByTestId("creative")).toHaveTextContent("Alpha");
    await new Promise((resolve) => setTimeout(resolve, 220));
    expect(screen.getByTestId("creative")).toHaveTextContent("Beta");
  });

  it("renders an honest unsold card for an empty pool", () => {
    render(<HouseAdCard />);
    expect(screen.getByText("Advertise here")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Advertise with ORINDLE" })).toHaveAttribute(
      "href",
      "/advertise",
    );
  });
});
