import "server-only";

/**
 * Test-fixture gate (Prompt 1 rules).
 *
 * Fixture data may ONLY be served when the server process is started with
 * `ORINDLE_FIXTURES=1`, which happens exclusively inside isolated automated
 * test runs (component/visual test servers). The normal preview and any
 * production build leave this unset, so real visitors never see fixture data.
 *
 * This module is server-only: it can never be bundled into client code.
 */
export function fixturesEnabled(): boolean {
  return process.env.ORINDLE_FIXTURES === "1";
}
