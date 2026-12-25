import { AudioLines, Blocks, Bot, ChartColumn, ChartNoAxesCombined, Clapperboard, Code2, Coffee, Compass, GitBranch, GraduationCap, HeartPulse, Image, ListChecks, Megaphone, MessageCircle, MessagesSquare, Music2, Palette, PenLine, PenTool, Server, Shapes, Share2, ShieldCheck, ShoppingBag, Sparkles, Terminal, Video, Wallet } from "lucide-react";

const icons = { AudioLines, Blocks, Bot, ChartColumn, ChartNoAxesCombined, Clapperboard, Code2, Coffee, Compass, GitBranch, GraduationCap, HeartPulse, Image, ListChecks, Megaphone, MessageCircle, MessagesSquare, Music2, Palette, PenLine, PenTool, Server, Shapes, Share2, ShieldCheck, ShoppingBag, Sparkles, Terminal, Video, Wallet };

export function CategoryIcon({ name, size = 16 }: { name: string; size?: number }) {
  const Icon = Object.prototype.hasOwnProperty.call(icons, name) ? icons[name as keyof typeof icons] : Shapes;
  return <Icon className="category-icon" size={size} strokeWidth={1.8} aria-hidden="true" />;
}
