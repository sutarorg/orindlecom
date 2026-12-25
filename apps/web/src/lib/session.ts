import "server-only";

/**
 * Viewer session for public pages.
 *
 * Prompt 1 is frontend-only: there is no authentication backend yet, so
 * `getSession` always returns null and visitors see signed-out UI
 * ("Sign in" prompts for votes, bookmarks and comments).
 *
 * Prompt 3 builds the auth pages; Prompt 7 replaces this implementation with
 * a Supabase session lookup. The signature stays identical so no UI changes.
 */
export type Session = {
  userId: string;
  username: string;
  displayName: string;
} | null;

export async function getSession(): Promise<Session> {
  return null;
}
