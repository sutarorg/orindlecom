import "server-only";

import type { GuideDetail, GuideList } from "@orindle/shared";

import { fixturesEnabled } from "@/lib/fixtures";
import { fixtureGuides } from "@/fixtures/data";

/**
 * Guides feature service (editorial listing).
 * Prompt 1 ships the layout with an honest empty listing — no fake article
 * cards. Prompt 6 owns editorial policy and initial content; Prompt 7 wires
 * storage. Fixture runs exercise the populated layout.
 */

export async function listGuides(): Promise<GuideList[]> {
  if (!fixturesEnabled()) return [];
  return fixtureGuides.map((guide) => guide);
}

export async function getGuide(slug: string): Promise<GuideDetail | null> {
  if (!fixturesEnabled()) return null;
  return fixtureGuides.find((g) => g.slug === slug)?.detail ?? null;
}
