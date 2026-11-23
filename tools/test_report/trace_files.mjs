// The unit test files whose XState runs are recorded, and the version stamp shared by the
// recorder (dashboard/testReportTrace.mjs) and the reader (machine_graph.cjs).
// Callers pass the dashboard directory: under jsdom, import.meta.url is not a file URL.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

// Paths are relative to dashboard/, as vitest reports them.
const modelFiles = [
  'src/state/questionState.ts',
  'src/state/questionDefinition.ts',
];
// Every unit test file that drives questionStateMachine through createActor.
export const traceTestFiles = [
  'src/state/progress.test.ts',
  'src/state/questionState.model.test.ts',
  'src/state/questionState.test.ts',
];

// One record per test file: each file runs in its own worker, so nothing is shared between them.
export function traceDirectory(dashboard) {
  return path.join(dashboard, '../tmp/test-report/transitions.trace');
}

export function traceRecordPath(dashboard, file) {
  return path.join(
    traceDirectory(dashboard),
    file.replaceAll('/', '__') + '.json'
  );
}

// Changing the model, the definitions, or any recorded test file makes every old record stale.
export function traceFingerprint(dashboard) {
  const fingerprint = crypto.createHash('sha256');
  for (const file of [...modelFiles, ...traceTestFiles]) {
    fingerprint.update(file + '\0');
    fingerprint.update(fs.readFileSync(path.join(dashboard, file)));
  }
  return fingerprint.digest('hex');
}
