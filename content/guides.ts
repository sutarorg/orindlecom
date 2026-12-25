import { withBasePath } from "@/lib/paths";

export interface Guide {
  slug: string;
  title: string;
  description: string;
  icon: "Rocket" | "PenLine" | "MessageCircle" | "Tags" | "GitBranch" | "ChartColumn";
  minutes: number;
  sections: { heading: string; paragraphs: string[] }[];
}

const artworkAlts: Record<string, string> = {
  "first-product-launch": "A yellow rocket launching from a laptop beside a checklist",
  "write-a-clear-tagline": "A yellow pencil and cursor beside a speech bubble with abstract writing lines",
  "ask-for-useful-feedback": "Two friendly speech bubbles, one yellow and one white, sharing a conversation",
  "choose-your-category": "Three illustrated folders and a compass helping choose a category",
  "useful-product-changelog": "A checklist clipboard, yellow pencil and update arrows",
  "measure-your-launch": "An illustrated dashboard with rising bars and a magnifying glass",
};

export function getGuideArtwork(slug: string) {
  return { src: withBasePath(`/images/guides/${slug}.webp`), alt: artworkAlts[slug] ?? "Original illustration for an ORINDLE maker guide" };
}

export const guides: Guide[] = [
  {
    slug: "first-product-launch", title: "Your first product launch, without the overwhelm", description: "A practical checklist for sharing what you've built.", icon: "Rocket", minutes: 5,
    sections: [
      { heading: "Start with one clear outcome", paragraphs: ["Before announcing your product, decide what you want someone to do: try it, understand it, or give feedback. Choose one primary action for your launch page. A clear next step is more useful than a long list of competing buttons.", "Write a one-sentence description that names who the product helps and what it helps them do. Read it aloud. If it needs a second explanation, simplify it before adding more features."] },
      { heading: "Make the basics trustworthy", paragraphs: ["Check that your website loads on a phone, that the primary action works, and that a real contact address is visible. Explain pricing in plain language. Show real screenshots rather than promising an imagined experience.", "Prepare a concise product name, a short tagline, a logo you own, and a few useful screenshots. These are the details people need to recognize and evaluate your product."] },
      { heading: "Launch, listen, improve", paragraphs: ["Share your launch with people who might genuinely benefit. Invite specific feedback about what is confusing, broken or missing. Do not pressure people to vote, share or subscribe.", "After publishing, keep a short changelog. Explain what changed and why. A useful launch is the beginning of a conversation, not a one-day performance."] },
    ],
  },
  {
    slug: "write-a-clear-tagline", title: "Write a tagline that actually explains your product", description: "Make your first impression clear, specific and human.", icon: "PenLine", minutes: 4,
    sections: [
      { heading: "Describe the job, not the hype", paragraphs: ["A tagline should help someone understand what your product does without opening another page. Start with a concrete verb and a specific outcome. Avoid claims that cannot be verified.", "Try this structure: help [a specific person] do [a useful task] with [a meaningful difference]. Keep the person or task if it makes the sentence clearer; remove filler when it does not."] },
      { heading: "Test it with a fresh reader", paragraphs: ["Ask someone unfamiliar with your product to explain it back after reading your tagline. If they guess a different use case, revise the language. Clarity is more valuable than sounding impressive.", "Keep it short enough to scan in a directory row. Use the longer description for context, limitations and details that matter to a potential user."] },
    ],
  },
  {
    slug: "ask-for-useful-feedback", title: "Ask for feedback without asking for a favor", description: "Start real conversations with the people who try your product.", icon: "MessageCircle", minutes: 4,
    sections: [
      { heading: "Make the request specific", paragraphs: ["Instead of asking people to say they love your product, ask what they tried and where they got stuck. Specific questions make honest feedback easier to give.", "For example: 'Was it clear how to get started?' or 'Which part took longer than you expected?' These questions reveal practical improvements without pressuring the person to praise your work."] },
      { heading: "Close the loop", paragraphs: ["Thank people for useful feedback, explain what you changed, and be honest about what you cannot change yet. Do not promise timelines you cannot meet.", "Keep public replies respectful. If a conversation becomes private or sensitive, offer a direct contact method rather than continuing a debate in public."] },
    ],
  },
  {
    slug: "choose-your-category", title: "Choose a category that helps people find you", description: "A simple approach to useful discovery and product taxonomy.", icon: "Tags", minutes: 3,
    sections: [
      { heading: "Lead with the main use case", paragraphs: ["Choose the category that describes what someone comes to your product to do. If your product supports several jobs, start with the one that is most complete and most useful today.", "A category is a navigation aid, not a keyword list. Adding unrelated categories makes it harder for the right person to recognize your product."] },
      { heading: "Use tags for the details", paragraphs: ["Use a small number of specific tags for platforms, workflows or capabilities that genuinely describe your product. Keep them consistent with your website and screenshots.", "Review your categories when your product evolves. An accurate category is more helpful than a popular one that does not match the experience."] },
    ],
  },
  {
    slug: "useful-product-changelog", title: "Write a changelog people will actually read", description: "Turn product updates into useful, honest progress notes.", icon: "GitBranch", minutes: 4,
    sections: [
      { heading: "Explain what changed for the user", paragraphs: ["A useful changelog starts with the user-visible change, not the internal implementation. Explain what is now possible, what is easier, or what was fixed.", "Group related changes, use plain language, and link to relevant documentation if a new workflow needs explanation. Avoid implying that an unfinished feature is already available."] },
      { heading: "Be precise about impact", paragraphs: ["If a change affects existing users, explain what they need to do. If a limitation remains, say so. Honest release notes build confidence over time.", "Keep a real date on every entry. A small, consistent history is more credible than a large announcement with no evidence of progress."] },
    ],
  },
  {
    slug: "measure-your-launch", title: "Measure your launch beyond the vanity metrics", description: "Focus on useful signals, not impressive-looking numbers.", icon: "ChartColumn", minutes: 5,
    sections: [
      { heading: "Choose a meaningful signal", paragraphs: ["Decide what success means for your product before looking at a dashboard. It might be a completed first task, a useful conversation, or a real customer using a feature again.", "Visits and votes can help explain discovery, but they are not proof that people found value. Do not treat them as revenue, customers or guaranteed growth."] },
      { heading: "Keep your measurement honest", paragraphs: ["Define the time window and what each metric counts. Separate visits from unique visitors, and scheduled advertising displays from actual viewable impressions.", "Use small, repeatable improvements based on what you learn. Respect privacy, avoid fabricated benchmarks, and never present an empty analytics dataset as a success story."] },
    ],
  },
];
