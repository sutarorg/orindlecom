import { permanentRedirect } from "next/navigation";
import { withBasePath } from "@/lib/paths";

export default function Leaderboards() { permanentRedirect(withBasePath("/launches")); }
