import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { AiPlatformStrip, AI_PLATFORMS } from "./ai-platforms";
import { CategoryGrid } from "./category-grid";
import { GuideCard } from "@/components/guides/guide-card";
import { categories } from "@orindle/shared";

describe("AiPlatformStrip", () => {
  it("shows the AI tools row with an honest, non-ranking caption", () => {
    render(<AiPlatformStrip />);
    expect(
      screen.getByText("The AI tools builders reach for"),
    ).toBeInTheDocument();
    for (const platform of AI_PLATFORMS) {
      expect(screen.getByText(platform.name)).toBeInTheDocument();
    }
  });

  it("makes no ranking or performance claim", () => {
    const { container } = render(<AiPlatformStrip />);
    const text = container.textContent ?? "";
    expect(text.toLowerCase()).not.toContain("rank");
    expect(text.toLowerCase()).not.toContain("traffic");
  });
});

describe("CategoryGrid", () => {
  it("renders one icon tile per category with a real product count", () => {
    render(
      <CategoryGrid
        categories={categories.map((category) => ({
          ...category,
          productCount: category.slug === "ai-tools" ? 7 : 0,
        }))}
      />,
    );

    expect(screen.getByText("AI Tools")).toBeInTheDocument();
    expect(screen.getByText("7")).toBeInTheDocument();
    // Categories with zero products stay hidden — no fake inventory.
    expect(screen.queryByText("Marketing")).not.toBeInTheDocument();
  });

  it("links each visible category to its page", () => {
    const design = categories.find((category) => category.slug === "design")!;
    render(
      <CategoryGrid
        categories={[{ ...design, productCount: 2 }]}
      />,
    );
    expect(screen.getByRole("link", { name: /Design/ })).toHaveAttribute(
      "href",
      "/categories/design",
    );
  });
});

describe("GuideCard", () => {
  const guide = {
    slug: "launch-your-first-saas-product",
    title: "How to launch your first SaaS product",
    excerpt: "A practical sequence for going from working build to public launch.",
    authorName: "ORINDLE Editorial",
    publishedAt: "2026-12-14T00:00:00.000Z",
    readingMinutes: 8,
    coverImageUrl: "/editorial/guide-launch-cover.svg",
  };

  it("renders the thumbnail with a reserved 16:9 slot and alt text", () => {
    render(<GuideCard guide={guide} />);
    const image = screen.getByAltText(guide.title);
    expect(image).toHaveAttribute("src", guide.coverImageUrl);
    expect(image.closest("div")).toHaveClass("aspect-[16/9]");
  });

  it("falls back to a decorative tile when no cover exists", () => {
    render(<GuideCard guide={{ ...guide, coverImageUrl: null }} />);
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });
});
