// Optional instrumented unit run: no changes to application tests or production config.
import base from '../../dashboard/vite.config.mts';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { traceDirectory } from './trace_files.mjs';
export default async () => {
  const config = await base();
  // Start each run without old records, so a run of only some recorded files stays incomplete.
  const dashboard = fileURLToPath(new URL('../../dashboard/', import.meta.url));
  fs.rmSync(traceDirectory(dashboard), { recursive: true, force: true });
  config.test.projects[0].test.setupFiles.push(
    fileURLToPath(
      new URL('../../dashboard/testReportTrace.mjs', import.meta.url)
    )
  );
  return config;
};
