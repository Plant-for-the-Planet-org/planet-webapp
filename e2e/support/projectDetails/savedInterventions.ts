import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

// Playwright empties `test-results` when a command-line run starts, so such a run never reads a file left by an earlier one. UI mode keeps the folder between runs, so tests there reuse the file until the setup runs again. Git ignores the folder.
const SAVED_DIR = path.join(__dirname, '../../../test-results/interventions');

// TreeMapper's host differs between environments, so match on the path only.
const INTERVENTIONS_PATH = /\/project\/([^/]+)\/interventions$/;

export const isInterventionsUrl = (url: URL) =>
  INTERVENTIONS_PATH.test(url.pathname);

/** Named after the project in the URL, so a test can never get another project's interventions. */
export const savedInterventionsFile = (url: string) => {
  const projectId = INTERVENTIONS_PATH.exec(new URL(url).pathname)?.[1];
  if (!projectId) throw new Error(`${url} is not an interventions URL.`);
  return path.join(SAVED_DIR, `${projectId}.json`);
};

/** Saves the body exactly as TreeMapper sent it. */
export const saveInterventions = (url: string, body: string) => {
  mkdirSync(SAVED_DIR, { recursive: true });
  writeFileSync(savedInterventionsFile(url), body);
};
