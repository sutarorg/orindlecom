import {
  Bot,
  BrainCircuit,
  Compass,
  Cpu,
  Gem,
  MessageSquare,
  Sparkles,
  Zap,
} from "lucide-react";

/**
 * "Built for the AI era" strip — original Lucide icon chips for the AI tools
 * builders reach for. These are original typographic/icon marks, NOT copies of
 * third-party brand logos, and the copy makes no ranking or performance claim.
 */
export const AI_PLATFORMS = [
  { name: "ChatGPT", icon: MessageSquare },
  { name: "Claude", icon: Sparkles },
  { name: "Gemini", icon: Gem },
  { name: "Grok", icon: Zap },
  { name: "Perplexity", icon: Compass },
  { name: "Copilot", icon: Bot },
  { name: "Llama", icon: BrainCircuit },
  { name: "Mistral", icon: Cpu },
] as const;

export function AiPlatformStrip({ className }: { className?: string }) {
  return (
    <div className={className}>
      <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
        The AI tools builders reach for
      </p>
      <ul className="mt-3 flex flex-wrap items-center justify-center gap-2">
        {AI_PLATFORMS.map(({ name, icon: Icon }) => (
          <li
            key={name}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-foreground/25 hover:bg-[#FEFBE9]"
          >
            <Icon className="size-3.5 text-foreground" aria-hidden="true" />
            {name}
          </li>
        ))}
      </ul>
    </div>
  );
}
