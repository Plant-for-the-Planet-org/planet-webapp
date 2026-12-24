import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

// Playwright empties `test-results` when a command-line run starts, so such a run never reads a file left by an earlier one. UI mode keeps the folder between runs, so tests there reuse the file until the setup runs again. Git ignores the folder.
const SAVED_DIR = path.join(__dirname, '../../../test-results/interventions');

/**
 * Matches a full interventions URL, with or without a query string, and captures the project id.
 * TreeMapper's host differs between environments, so it is not part of the pattern.
 */
export const INTERVENTIONS_URL =
  /\/project\/([^/?#]+)\/interventions(?=[?#]|$)/;

/** Named after the project in the URL, so a test can never get another project's interventions. */
export const savedInterventionsFile = (url: string) => {
  const projectId = INTERVENTIONS_URL.exec(url)?.[1];
  if (!projectId) throw new Error(`${url} is not an interventions URL.`);
  return path.join(SAVED_DIR, `${projectId}.json`);
};

/** Saves the body exactly as TreeMapper sent it. */
export const saveInterventions = (url: string, body: string) => {
  mkdirSync(SAVED_DIR, { recursive: true });
  writeFileSync(savedInterventionsFile(url), body);
};
