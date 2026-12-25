import type {
  ChangelogEntry,
  Comment,
  GuideDetail,
  GuideList,
  ProductDetail,
  FounderPage,
  AdCreative,
} from "@orindle/shared";

/**
 * ISOLATED TEST FIXTURES — never served unless ORINDLE_FIXTURES=1 (server-only).
 *
 * These records exist so component tests and visual-audit runs can exercise
 * populated layouts (product detail, founder profile, comments, guides, ad
 * rotation) without exposing fake data to real visitors. They are fictional
 * and contain no real brands, people, metrics or screenshots.
 *
 * Product media: fixture products intentionally have no screenshot images —
 * the gallery renders its honest empty state. Logos are rendered as letter
 * monograms by the UI (logoUrl is null), never as generated fake logos.
 */

export type FixtureProduct = ProductDetail & {
  /** Upvotes earned inside the trailing 7-day trending window. */
  recentUpvotes: number;
};

const DAY = 24 * 60 * 60 * 1000;
const now = Date.parse("2026-12-24T12:00:00.000Z");
const iso = (daysAgo: number) => new Date(now - daysAgo * DAY).toISOString();

export const fixtureProducts: FixtureProduct[] = [
  {
    id: "fp-001",
    slug: "flowline",
    name: "Flowline",
    tagline: "Async standups that write themselves",
    websiteUrl: "https://example.com/flowline",
    logoUrl: null,
    category: { slug: "productivity", name: "Productivity" },
    tags: ["async", "teams", "status-updates"],
    pricingType: "freemium",
    startingPrice: 8,
    pricingCurrency: "USD",
    upvoteCount: 142,
    recentUpvotes: 38,
    commentCount: 4,
    publishedAt: iso(2),
    description:
      "Flowline turns scattered team updates into a single daily digest. Team members answer a short prompt in their own time; Flowline drafts the summary, flags blockers and posts it where the team already works. No meetings, no status ping-pong — just a readable record of what moved and what is stuck.",
    founder: {
      username: "mayaokonkwo",
      displayName: "Maya Okonkwo",
      avatarUrl: null,
      isVerifiedMaker: true,
    },
    platforms: ["Web", "Slack", "Microsoft Teams"],
    pricingUrl: "https://example.com/flowline/pricing",
    socialLinks: { website: "https://example.com/flowline" },
    screenshots: [],
    features: [
      {
        title: "Daily digest drafting",
        description:
          "Collects each member's update and drafts a structured summary automatically.",
      },
      {
        title: "Blocker tracking",
        description:
          "Highlights blocked items and keeps them visible until they are resolved.",
      },
      {
        title: "Tool integrations",
        description: "Posts digests to Slack or Microsoft Teams on your schedule.",
      },
    ],
    changelog: [
      {
        id: "fp-001-c1",
        title: "Weekly rollups",
        body: "Flowline can now combine five daily digests into a Friday weekly rollup with trend notes.",
        version: "1.4.0",
        publishedAt: iso(1),
      },
      {
        id: "fp-001-c2",
        title: "Slack blocks",
        body: "Digests render as rich Slack blocks with collapsible blocker sections.",
        version: "1.3.2",
        publishedAt: iso(9),
      },
    ],
    createdAt: iso(2),
  },
  {
    id: "fp-002",
    slug: "metricowl",
    name: "Metricowl",
    tagline: "Privacy-first product analytics in plain English",
    websiteUrl: "https://example.com/metricowl",
    logoUrl: null,
    category: { slug: "analytics", name: "Analytics" },
    tags: ["privacy", "dashboards", "product-analytics"],
    pricingType: "paid",
    startingPrice: 29,
    pricingCurrency: "USD",
    upvoteCount: 118,
    recentUpvotes: 31,
    commentCount: 2,
    publishedAt: iso(3),
    description:
      "Metricowl answers product questions without harvesting personal data. It aggregates behaviour into plain-English insights — where people stall, which features stick, what a release changed — and keeps every metric cookieless and exportable.",
    founder: {
      username: "mayaokonkwo",
      displayName: "Maya Okonkwo",
      avatarUrl: null,
      isVerifiedMaker: true,
    },
    platforms: ["Web", "JavaScript"],
    pricingUrl: null,
    socialLinks: {},
    screenshots: [],
    features: [
      {
        title: "Cookieless by default",
        description: "No identifiers stored; sessions are rotated and aggregated.",
      },
      {
        title: "Plain-English insights",
        description: "Weekly summaries explain changes without dashboard archaeology.",
      },
    ],
    changelog: [
      {
        id: "fp-002-c1",
        title: "Release comparisons",
        body: "Compare any two releases side by side with automatic significance hints.",
        version: "2.1.0",
        publishedAt: iso(4),
      },
    ],
    createdAt: iso(3),
  },
  {
    id: "fp-003",
    slug: "shipkit",
    name: "ShipKit",
    tagline: "Changelogs and release notes from your git history",
    websiteUrl: "https://example.com/shipkit",
    logoUrl: null,
    category: { slug: "developer-tools", name: "Developer Tools" },
    tags: ["changelog", "releases", "git"],
    pricingType: "freemium",
    startingPrice: 12,
    pricingCurrency: "USD",
    upvoteCount: 97,
    recentUpvotes: 27,
    commentCount: 3,
    publishedAt: iso(5),
    description:
      "ShipKit reads merged pull requests and drafts human release notes. Writers edit the draft, pick a channel and publish a branded changelog page that stays in sync with your tags.",
    founder: {
      username: "devrajpatel",
      displayName: "Dev Raj Patel",
      avatarUrl: null,
      isVerifiedMaker: true,
    },
    platforms: ["Web", "GitHub", "GitLab"],
    pricingUrl: "https://example.com/shipkit/pricing",
    socialLinks: { website: "https://example.com/shipkit" },
    screenshots: [],
    features: [
      {
        title: "PR-aware drafts",
        description: "Groups merged PRs by label and writes a first-pass note.",
      },
      {
        title: "Hosted changelog",
        description: "Publishes a fast, indexable release page per project.",
      },
    ],
    changelog: [
      {
        id: "fp-003-c1",
        title: "GitLab support",
        body: "GitLab merge requests are now parsed with the same label grouping as GitHub.",
        version: "0.9.0",
        publishedAt: iso(3),
      },
    ],
    createdAt: iso(5),
  },
  {
    id: "fp-004",
    slug: "palettestack",
    name: "Palettestack",
    tagline: "Generate accessible color systems from one hue",
    websiteUrl: "https://example.com/palettestack",
    logoUrl: null,
    category: { slug: "design", name: "Design" },
    tags: ["color", "accessibility", "design-systems"],
    pricingType: "free",
    startingPrice: null,
    pricingCurrency: null,
    upvoteCount: 86,
    recentUpvotes: 24,
    commentCount: 1,
    publishedAt: iso(6),
    description:
      "Start with one brand hue and Palettestack builds a complete ramp with checked contrast pairs for text, borders and states. Export tokens for CSS, Tailwind or Figma variables in a single click.",
    founder: {
      username: "lenaflow",
      displayName: "Lena Fischer",
      avatarUrl: null,
      isVerifiedMaker: false,
    },
    platforms: ["Web"],
    pricingUrl: null,
    socialLinks: {},
    screenshots: [],
    features: [
      {
        title: "Contrast-checked ramps",
        description: "Every generated pair is verified against WCAG thresholds.",
      },
      {
        title: "Token export",
        description: "Ships CSS variables, Tailwind config and Figma variable sets.",
      },
    ],
    changelog: [],
    createdAt: iso(6),
  },
  {
    id: "fp-005",
    slug: "ledgerlite",
    name: "LedgerLite",
    tagline: "Bookkeeping built for solo SaaS founders",
    websiteUrl: "https://example.com/ledgerlite",
    logoUrl: null,
    category: { slug: "finance", name: "Finance" },
    tags: ["bookkeeping", "invoicing", "tax"],
    pricingType: "paid",
    startingPrice: 19,
    pricingCurrency: "USD",
    upvoteCount: 64,
    recentUpvotes: 12,
    commentCount: 0,
    publishedAt: iso(9),
    description:
      "LedgerLite connects your payment providers and bank feed, categorises SaaS revenue automatically and produces tax-ready reports your accountant will actually accept.",
    founder: {
      username: "devrajpatel",
      displayName: "Dev Raj Patel",
      avatarUrl: null,
      isVerifiedMaker: true,
    },
    platforms: ["Web"],
    pricingUrl: "https://example.com/ledgerlite/pricing",
    socialLinks: {},
    screenshots: [],
    features: [
      {
        title: "Automatic categorisation",
        description: "Maps payouts, subscriptions and refunds to the right ledger.",
      },
    ],
    changelog: [],
    createdAt: iso(9),
  },
  {
    id: "fp-006",
    slug: "formforge",
    name: "FormForge",
    tagline: "Build multi-step forms without a developer",
    websiteUrl: "https://example.com/formforge",
    logoUrl: null,
    category: { slug: "no-code", name: "No-Code" },
    tags: ["forms", "logic", "embeds"],
    pricingType: "freemium",
    startingPrice: 15,
    pricingCurrency: "USD",
    upvoteCount: 59,
    recentUpvotes: 18,
    commentCount: 2,
    publishedAt: iso(11),
    description:
      "FormForge is a visual builder for branching forms: drag fields, add rules, embed anywhere. Submissions land in a clean inbox with webhooks to the tools you already use.",
    founder: {
      username: "lenaflow",
      displayName: "Lena Fischer",
      avatarUrl: null,
      isVerifiedMaker: false,
    },
    platforms: ["Web", "Embed"],
    pricingUrl: null,
    socialLinks: {},
    screenshots: [],
    features: [
      {
        title: "Branching logic",
        description: "Show or hide fields based on previous answers without code.",
      },
    ],
    changelog: [],
    createdAt: iso(11),
  },
  {
    id: "fp-007",
    slug: "promptbench",
    name: "Promptbench",
    tagline: "Test and compare LLM prompts side by side",
    websiteUrl: "https://example.com/promptbench",
    logoUrl: null,
    category: { slug: "ai-tools", name: "AI Tools" },
    tags: ["llm", "evals", "prompts"],
    pricingType: "freemium",
    startingPrice: 20,
    pricingCurrency: "USD",
    upvoteCount: 131,
    recentUpvotes: 41,
    commentCount: 5,
    publishedAt: iso(1),
    description:
      "Promptbench runs your prompt against multiple models and versions, scores the outputs with reusable rubrics and shows regressions before they reach production.",
    founder: {
      username: "devrajpatel",
      displayName: "Dev Raj Patel",
      avatarUrl: null,
      isVerifiedMaker: true,
    },
    platforms: ["Web", "API"],
    pricingUrl: "https://example.com/promptbench/pricing",
    socialLinks: { website: "https://example.com/promptbench" },
    screenshots: [],
    features: [
      {
        title: "Side-by-side runs",
        description: "Compare model and prompt variants on the same test set.",
      },
      {
        title: "Rubric scoring",
        description: "Reusable rubrics turn subjective output quality into trends.",
      },
    ],
    changelog: [
      {
        id: "fp-007-c1",
        title: "Regression alerts",
        body: "Get notified when a prompt change drops a rubric score below your baseline.",
        version: "1.1.0",
        publishedAt: iso(1),
      },
    ],
    createdAt: iso(1),
  },
  {
    id: "fp-008",
    slug: "replycraft",
    name: "Replycraft",
    tagline: "Draft customer replies that match your tone",
    websiteUrl: "https://example.com/replycraft",
    logoUrl: null,
    category: { slug: "marketing", name: "Marketing" },
    tags: ["support", "email", "tone"],
    pricingType: "paid",
    startingPrice: 25,
    pricingCurrency: "USD",
    upvoteCount: 72,
    recentUpvotes: 22,
    commentCount: 1,
    publishedAt: iso(4),
    description:
      "Replycraft learns from the replies your team has already sent and drafts new answers in the same voice, with sources linked so agents can verify before sending.",
    founder: {
      username: "mayaokonkwo",
      displayName: "Maya Okonkwo",
      avatarUrl: null,
      isVerifiedMaker: true,
    },
    platforms: ["Web", "Gmail", "Outlook"],
    pricingUrl: null,
    socialLinks: {},
    screenshots: [],
    features: [
      {
        title: "Tone matching",
        description: "Trains on your sent history to mirror vocabulary and pacing.",
      },
    ],
    changelog: [],
    createdAt: iso(4),
  },
  {
    id: "fp-009",
    slug: "jobloop",
    name: "Jobloop",
    tagline: "A hiring pipeline small teams can actually maintain",
    websiteUrl: "https://example.com/jobloop",
    logoUrl: null,
    category: { slug: "saas-business", name: "SaaS & Business" },
    tags: ["hiring", "pipeline", "interviews"],
    pricingType: "paid",
    startingPrice: 49,
    pricingCurrency: "USD",
    upvoteCount: 48,
    recentUpvotes: 9,
    commentCount: 0,
    publishedAt: iso(13),
    description:
      "Jobloop gives lean teams a shared pipeline: structured scorecards, scheduled interviews and a candidate page that keeps everyone honest about the next step.",
    founder: {
      username: "lenaflow",
      displayName: "Lena Fischer",
      avatarUrl: null,
      isVerifiedMaker: false,
    },
    platforms: ["Web"],
    pricingUrl: "https://example.com/jobloop/pricing",
    socialLinks: {},
    screenshots: [],
    features: [
      {
        title: "Structured scorecards",
        description: "Interviewers score against the same criteria every time.",
      },
    ],
    changelog: [],
    createdAt: iso(13),
  },
  {
    id: "fp-010",
    slug: "tidewiki",
    name: "Tidewiki",
    tagline: "Documentation that stays current with your code",
    websiteUrl: "https://example.com/tidewiki",
    logoUrl: null,
    category: { slug: "saas-business", name: "SaaS & Business" },
    tags: ["docs", "open-source", "knowledge-base"],
    pricingType: "open_source",
    startingPrice: null,
    pricingCurrency: null,
    upvoteCount: 93,
    recentUpvotes: 26,
    commentCount: 2,
    publishedAt: iso(8),
    description:
      "Tidewiki keeps documentation beside the code it describes, proposes edits when files move and publishes a fast static site your whole team can search.",
    founder: {
      username: "devrajpatel",
      displayName: "Dev Raj Patel",
      avatarUrl: null,
      isVerifiedMaker: true,
    },
    platforms: ["Web", "CLI", "GitHub"],
    pricingUrl: null,
    socialLinks: {},
    screenshots: [],
    features: [
      {
        title: "Drift detection",
        description: "Flags docs that reference renamed or removed modules.",
      },
    ],
    changelog: [],
    createdAt: iso(8),
  },
  {
    id: "fp-011",
    slug: "meetwise",
    name: "Meetwise",
    tagline: "Scheduling across time zones without the back-and-forth",
    websiteUrl: "https://example.com/meetwise",
    logoUrl: null,
    category: { slug: "productivity", name: "Productivity" },
    tags: ["scheduling", "calendar", "remote"],
    pricingType: "freemium",
    startingPrice: 6,
    pricingCurrency: "USD",
    upvoteCount: 55,
    recentUpvotes: 14,
    commentCount: 1,
    publishedAt: iso(14),
    description:
      "Meetwise shares availability as a living page that respects working hours in every participant's zone and books the first slot everyone can attend.",
    founder: {
      username: "mayaokonkwo",
      displayName: "Maya Okonkwo",
      avatarUrl: null,
      isVerifiedMaker: true,
    },
    platforms: ["Web", "Google Calendar"],
    pricingUrl: null,
    socialLinks: {},
    screenshots: [],
    features: [
      {
        title: "Working-hour aware",
        description: "Never proposes 3 a.m. slots to anyone on the invite.",
      },
    ],
    changelog: [],
    createdAt: iso(14),
  },
  {
    id: "fp-012",
    slug: "snapwright",
    name: "Snapwright",
    tagline: "Screenshot testing for every pull request",
    websiteUrl: "https://example.com/snapwright",
    logoUrl: null,
    category: { slug: "developer-tools", name: "Developer Tools" },
    tags: ["testing", "ci", "visual-regression"],
    pricingType: "paid",
    startingPrice: 39,
    pricingCurrency: "USD",
    upvoteCount: 68,
    recentUpvotes: 20,
    commentCount: 1,
    publishedAt: iso(7),
    description:
      "Snapwright renders your UI in CI, compares screenshots pixel-for-pixel with intelligent thresholds and posts the visual diff straight onto the pull request.",
    founder: {
      username: "lenaflow",
      displayName: "Lena Fischer",
      avatarUrl: null,
      isVerifiedMaker: false,
    },
    platforms: ["Web", "GitHub Actions"],
    pricingUrl: "https://example.com/snapwright/pricing",
    socialLinks: {},
    screenshots: [],
    features: [
      {
        title: "Visual diffs on PRs",
        description: "Reviewers see changed regions without leaving GitHub.",
      },
    ],
    changelog: [],
    createdAt: iso(7),
  },
];

export const fixtureFounders: FounderPage[] = [
  {
    profile: {
      username: "mayaokonkwo",
      displayName: "Maya Okonkwo",
      avatarUrl: null,
      coverUrl: null,
      bio: "Building calm software for small teams. I care about async workflows, honest metrics and tools that respect attention.",
      location: "Austin, TX",
      websiteUrl: "https://example.com/maya",
      socialLinks: { website: "https://example.com/maya" },
      isVerifiedMaker: true,
      memberSince: iso(120),
      stats: { productCount: 0, totalUpvotes: 0, totalBookmarks: 0 },
    },
    products: [],
    activity: [],
  },
  {
    profile: {
      username: "devrajpatel",
      displayName: "Dev Raj Patel",
      avatarUrl: null,
      coverUrl: null,
      bio: "Developer tools and AI experiments. Previously maintained open-source release tooling for six years.",
      location: "Pune, IN",
      websiteUrl: "https://example.com/devraj",
      socialLinks: { website: "https://example.com/devraj" },
      isVerifiedMaker: true,
      memberSince: iso(200),
      stats: { productCount: 0, totalUpvotes: 0, totalBookmarks: 0 },
    },
    products: [],
    activity: [],
  },
  {
    profile: {
      username: "lenaflow",
      displayName: "Lena Fischer",
      avatarUrl: null,
      coverUrl: null,
      bio: "Designer turned no-code builder. I ship small, useful products and write about accessible design systems.",
      location: "Berlin, DE",
      websiteUrl: null,
      socialLinks: {},
      isVerifiedMaker: false,
      memberSince: iso(60),
      stats: { productCount: 0, totalUpvotes: 0, totalBookmarks: 0 },
    },
    products: [],
    activity: [],
  },
];

export const fixtureGuides: (GuideList & { detail: GuideDetail })[] = [
  {
    slug: "launch-your-first-saas-product",
    title: "How to launch your first SaaS product",
    excerpt:
      "A practical sequence for going from working build to public launch — positioning, page, pricing and the first week after ship day.",
    authorName: "ORINDLE Editorial",
    publishedAt: iso(10),
    readingMinutes: 8,
    coverImageUrl: "/editorial/guide-launch-cover.svg",
    detail: {
      slug: "launch-your-first-saas-product",
      title: "How to launch your first SaaS product",
      excerpt:
        "A practical sequence for going from working build to public launch — positioning, page, pricing and the first week after ship day.",
      authorName: "ORINDLE Editorial",
      publishedAt: iso(10),
      readingMinutes: 8,
      coverImageUrl: null,
      updatedAt: null,
      blocks: [
        {
          type: "paragraph",
          text: "A launch is a sequence of small, verifiable decisions — not one dramatic moment. Work through them in order and ship day becomes ordinary in the best way.",
        },
        { type: "heading", text: "1. Fix the promise" },
        {
          type: "paragraph",
          text: "Write one sentence that names the user, the job and the outcome. If two customers describe your product differently, the promise is not fixed yet — keep interviewing until it is.",
        },
        { type: "heading", text: "2. Build the smallest proof" },
        {
          type: "list",
          items: [
            "A landing page with the promise, a demo and one clear call to action",
            "A working path from signup to first value in under ten minutes",
            "Pricing you can explain in a single paragraph",
          ],
        },
        { type: "heading", text: "3. Choose your launch surface" },
        {
          type: "paragraph",
          text: "Pick one directory where your audience already looks, one channel you can sustain and one community you genuinely participate in. Depth beats breadth on launch week.",
        },
        { type: "heading", text: "4. The week after" },
        {
          type: "paragraph",
          text: "Talk to everyone who tries the product. Fix the friction they hit, publish what you learned as a changelog entry and keep the loop running — launches are the start of the distribution habit, not the end of it.",
        },
      ],
      relatedLinks: [
        { title: "Browse launches on ORINDLE", href: "/launches" },
        { title: "See product categories", href: "/categories" },
      ],
    },
  },
  {
    slug: "writing-a-tagline-people-remember",
    title: "Writing a tagline people remember",
    excerpt:
      "Why the best product taglines are specific rather than clever, and a five-pass editing method for getting there.",
    authorName: "ORINDLE Editorial",
    publishedAt: iso(16),
    readingMinutes: 6,
    coverImageUrl: "/editorial/guide-tagline-cover.svg",
    detail: {
      slug: "writing-a-tagline-people-remember",
      title: "Writing a tagline people remember",
      excerpt:
        "Why the best product taglines are specific rather than clever, and a five-pass editing method for getting there.",
      authorName: "ORINDLE Editorial",
      publishedAt: iso(16),
      readingMinutes: 6,
      coverImageUrl: null,
      updatedAt: null,
      blocks: [
        {
          type: "paragraph",
          text: "A tagline has one job: help the right person recognise themselves in your product within two seconds. Cleverness is optional; specificity is not.",
        },
        { type: "heading", text: "The five passes" },
        {
          type: "list",
          items: [
            "Name the outcome, not the technology",
            "Cut every adjective that could describe a competitor",
            "Read it aloud at conversational speed",
            "Test it on someone outside your industry",
            "Stop editing once it survives a week of real use",
          ],
        },
        {
          type: "quote",
          text: "If your tagline needs a footnote, it is a paragraph wearing a costume.",
        },
      ],
      relatedLinks: [{ title: "Browse launches on ORINDLE", href: "/launches" }],
    },
  },
  {
    slug: "pre-launch-checklist-for-indie-founders",
    title: "A pre-launch checklist for indie founders",
    excerpt:
      "The unglamorous items — analytics, support inbox, backup plan, legal pages — that separate a smooth launch week from a chaotic one.",
    authorName: "ORINDLE Editorial",
    publishedAt: iso(21),
    readingMinutes: 7,
    coverImageUrl: "/editorial/guide-checklist-cover.svg",
    detail: {
      slug: "pre-launch-checklist-for-indie-founders",
      title: "A pre-launch checklist for indie founders",
      excerpt:
        "The unglamorous items — analytics, support inbox, backup plan, legal pages — that separate a smooth launch week from a chaotic one.",
      authorName: "ORINDLE Editorial",
      publishedAt: iso(21),
      readingMinutes: 7,
      coverImageUrl: null,
      updatedAt: null,
      blocks: [
        {
          type: "paragraph",
          text: "Most launch-day panic is caused by an item that was visible for weeks and never written down. Print this list and check it twice.",
        },
        { type: "heading", text: "Before you announce" },
        {
          type: "list",
          items: [
            "Signup, login and password reset tested on a fresh browser",
            "A visible way to contact a human (support inbox with auto-reply)",
            "Privacy, terms and cookie pages reachable from the footer",
            "Analytics that respect visitor privacy and a backup of the database",
            "One screenshot-ready demo path that never hits a dead end",
          ],
        },
        { type: "heading", text: "During launch week" },
        {
          type: "paragraph",
          text: "Keep a single document of what you hear: praise, confusion, requests. Ship fixes daily and publish them as changelog entries — visible progress converts curious visitors better than any counter.",
        },
      ],
      relatedLinks: [
        { title: "Publish your product on ORINDLE", href: "/submit" },
        { title: "Advertising options", href: "/advertise" },
      ],
    },
  },
];

export const fixtureComments: Comment[] = [
  {
    id: "fc-001",
    productId: "fp-001",
    parentId: null,
    content:
      "We replaced our daily call with Flowline last month. The blocker section is the part the team actually reads.",
    author: {
      username: "lenaflow",
      displayName: "Lena Fischer",
      avatarUrl: null,
    },
    isMakerReply: false,
    likeCount: 6,
    likedByViewer: null,
    createdAt: iso(1),
    updatedAt: iso(1),
    replies: [
      {
        id: "fc-001-r1",
        productId: "fp-001",
        parentId: "fc-001",
        content:
          "That's exactly what we designed it for — thanks for trying it! Weekly rollups are live if you want the Friday summary too.",
        author: {
          username: "mayaokonkwo",
          displayName: "Maya Okonkwo",
          avatarUrl: null,
        },
        isMakerReply: true,
        likeCount: 2,
        likedByViewer: null,
        createdAt: iso(1),
        updatedAt: iso(1),
      },
    ],
  },
  {
    id: "fc-002",
    productId: "fp-001",
    parentId: null,
    content:
      "Does the Slack integration post to multiple channels or one per team?",
    author: {
      username: "devrajpatel",
      displayName: "Dev Raj Patel",
      avatarUrl: null,
    },
    isMakerReply: false,
    likeCount: 1,
    likedByViewer: null,
    createdAt: iso(2),
    updatedAt: iso(2),
    replies: [],
  },
];

/** Fictional paid creatives — fixtures only (isolated test runs). */
export const fixtureSidebarAds: AdCreative[] = [
  {
    id: "ad-sb-1",
    placementType: "sidebar",
    brandName: "Kitspace",
    headline: "Ship your design system faster",
    description: "Component kits that stay in sync with your code.",
    destinationUrl: "https://example.com/kitspace",
    logoUrl: null,
  },
  {
    id: "ad-sb-2",
    placementType: "sidebar",
    brandName: "Draftly",
    headline: "Docs that write themselves",
    description: "Turn meeting notes into published documentation.",
    destinationUrl: "https://example.com/draftly",
    logoUrl: null,
  },
  {
    id: "ad-sb-3",
    placementType: "sidebar",
    brandName: "Postary",
    headline: "Plan a month of posts in an hour",
    description: "Calendar-first social planning for small teams.",
    destinationUrl: "https://example.com/postary",
    logoUrl: null,
  },
  {
    id: "ad-sb-4",
    placementType: "sidebar",
    brandName: "Sendbee",
    headline: "Email that respects inboxes",
    description: "Deliverability tooling with plain-language reports.",
    destinationUrl: "https://example.com/sendbee",
    logoUrl: null,
  },
];

export const fixtureSpotlightAds: AdCreative[] = [
  {
    id: "ad-sp-1",
    placementType: "spotlight",
    brandName: "Lumenbase",
    headline: "Your metrics, one honest dashboard",
    description: "Lumenbase joins product and revenue data without the spreadsheet tax.",
    destinationUrl: "https://example.com/lumenbase",
    logoUrl: null,
  },
  {
    id: "ad-sp-2",
    placementType: "spotlight",
    brandName: "Copypod",
    headline: "Record once, publish everywhere",
    description: "Turn one recording into a post, a clip and a newsletter issue.",
    destinationUrl: "https://example.com/copypod",
    logoUrl: null,
  },
  {
    id: "ad-sp-3",
    placementType: "spotlight",
    brandName: "Stackframe",
    headline: "Monitor what your users feel",
    description: "Front-end performance alerts tied to real session impact.",
    destinationUrl: "https://example.com/stackframe",
    logoUrl: null,
  },
];

/** Changelog activity feed used on founder profiles. */
export const fixtureChangelogByProduct: Record<string, ChangelogEntry[]> =
  Object.fromEntries(
    fixtureProducts
      .filter((p) => p.changelog.length > 0)
      .map((p) => [p.id, p.changelog]),
  );
