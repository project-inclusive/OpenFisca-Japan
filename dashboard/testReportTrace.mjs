import { afterAll, expect, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { transitionKey } from '../tools/test_report/transition_key.mjs';
import {
  traceFingerprint,
  traceRecordPath,
  traceTestFiles,
} from '../tools/test_report/trace_files.mjs';

const observations = new Map();
vi.mock('xstate', async (importOriginal) => {
  const original = await importOriginal();
  return {
    ...original,
    createActor(logic, options = {}) {
      return original.createActor(logic, {
        ...options,
        inspect(event) {
          options.inspect?.(event);
          if (event.type !== '@xstate.microstep') return;
          const name = expect.getState().currentTestName;
          for (const transition of event._transitions) {
            const key = transitionKey(transition);
            if (!observations.has(key)) observations.set(key, new Set());
            observations.get(key).add(name);
          }
        },
      });
    },
  };
});
// Each test file runs in its own worker, so each recorded file writes its own record.
afterAll(() => {
  // vitest runs from the dashboard directory.
  const dashboard = path.resolve();
  const file = path
    .relative(dashboard, expect.getState().testPath)
    .split(path.sep)
    .join('/');
  if (!traceTestFiles.includes(file)) return;
  const record = traceRecordPath(dashboard, file);
  fs.mkdirSync(path.dirname(record), { recursive: true });
  fs.writeFileSync(
    record,
    JSON.stringify(
      {
        file,
        fingerprint: traceFingerprint(dashboard),
        tests: Object.fromEntries(
          [...observations].map(([key, names]) => [key, [...names].sort()])
        ),
      },
      null,
      2
    ) + '\n'
  );
});
