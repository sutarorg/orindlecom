import type { AdvertisingConfig, Category, DisplaySlot, Founder } from "@/lib/types";

export const SITE = {
  name: "ORINDLE",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://orindle.com",
  email: "tejassutar.business@gmail.com",
  description: "A home for independent products. Discover new SaaS and AI tools, and launch what you've built. Free to submit. Ranked by the community.",
};

export const advertisingConfig: AdvertisingConfig = {
  maxCampaigns: 20,
  sidebarAllocation: null,
  spotlightAllocation: null,
  rotationMilliseconds: 5000,
};

export const displaySlots: DisplaySlot[] = [
  ...Array.from({ length: 4 }, (_, index) => ({ id: `SIDEBAR_LEFT_${index + 1}`, type: "sidebar" as const, side: "left" as const, index })),
  ...Array.from({ length: 4 }, (_, index) => ({ id: `SIDEBAR_RIGHT_${index + 1}`, type: "sidebar" as const, side: "right" as const, index: index + 4 })),
  ...Array.from({ length: 3 }, (_, index) => ({ id: `SPOTLIGHT_${index + 1}`, type: "spotlight" as const, index })),
];

export const founder: Founder = {
  username: "tejas",
  name: "Tejas",
  bio: "I'm building ORINDLE to give independent makers a simple place to share what they're building and help people discover useful products. I believe a good idea deserves to be found, without a big launch budget.",
  avatarUrl: "/images/tejas.webp",
  verifiedMaker: false,
  socialLinks: [],
  products: 0,
};

export const categories: Category[] = [
  { slug: "ai-productivity", name: "AI Productivity", description: "AI tools that help you get more meaningful work done.", icon: "Sparkles" },
  { slug: "ai-writing", name: "AI Writing", description: "Tools for clearer writing, better drafts and thoughtful content.", icon: "PenLine" },
  { slug: "ai-coding", name: "AI Coding", description: "Discover tools that help you build, test and ship software.", icon: "Code2" },
  { slug: "ai-agents", name: "AI Agents & Automation", description: "Useful agents and automation for repeatable work.", icon: "Bot" },
  { slug: "ai-image", name: "AI Image Generation", description: "Create and edit images with independent AI products.", icon: "Image" },
  { slug: "ai-video", name: "AI Video", description: "Video creation, editing and storytelling tools.", icon: "Video" },
  { slug: "ai-voice", name: "AI Voice & Audio", description: "Audio, speech and voice tools for creators and teams.", icon: "AudioLines" },
  { slug: "ai-chatbots", name: "AI Chatbots & Support", description: "Helpful conversational tools and customer support products.", icon: "MessagesSquare" },
  { slug: "ai-marketing", name: "AI Marketing & SEO", description: "Practical tools for reaching the right people.", icon: "Megaphone" },
  { slug: "ai-sales", name: "AI Sales & Outreach", description: "Tools for thoughtful sales and useful outreach.", icon: "ChartNoAxesCombined" },
  { slug: "ai-design", name: "AI Design & UI", description: "Design assistance and interface tools for makers.", icon: "Palette" },
  { slug: "ai-data", name: "AI Data & Analytics", description: "Make sense of data with clear, useful tools.", icon: "ChartColumn" },
  { slug: "developer-tools", name: "Developer Products", description: "Tools built for people who build software.", icon: "Terminal" },
  { slug: "no-code", name: "No Code", description: "Build useful products without writing every line of code.", icon: "Blocks" },
  { slug: "content-creation", name: "Content Creation", description: "Independent tools for creating and sharing your work.", icon: "Clapperboard" },
  { slug: "productivity", name: "Productivity", description: "Simple tools for a more focused day.", icon: "ListChecks" },
  { slug: "design", name: "Design Tools", description: "Thoughtful tools for visual work and creative teams.", icon: "PenTool" },
  { slug: "communication", name: "Communication", description: "Better ways for people and teams to stay in touch.", icon: "MessageCircle" },
  { slug: "e-commerce", name: "E-Commerce", description: "Tools for independent stores and online businesses.", icon: "ShoppingBag" },
  { slug: "education", name: "Education", description: "Products that make learning more accessible.", icon: "GraduationCap" },
  { slug: "finance", name: "Finance", description: "Useful tools for understanding and managing money.", icon: "Wallet" },
  { slug: "health-fitness", name: "Health & Fitness", description: "Tools for everyday wellbeing and healthy habits.", icon: "HeartPulse" },
  { slug: "social-media", name: "Social Media", description: "Create, organize and share on social platforms.", icon: "Share2" },
  { slug: "open-source", name: "Open Source", description: "Open tools you can inspect, use and contribute to.", icon: "GitBranch" },
  { slug: "security", name: "Security", description: "Tools for safer digital work and online products.", icon: "ShieldCheck" },
  { slug: "devops", name: "DevOps", description: "Infrastructure and deployment tools for small teams.", icon: "Server" },
  { slug: "lifestyle", name: "Lifestyle", description: "Useful products for everyday life beyond work.", icon: "Coffee" },
  { slug: "travel", name: "Travel", description: "Tools for planning and enjoying your next trip.", icon: "Compass" },
  { slug: "music", name: "Music", description: "Independent tools for making and discovering music.", icon: "Music2" },
  { slug: "other", name: "Other", description: "Interesting products that don't fit neatly into one box.", icon: "Shapes" },
];
