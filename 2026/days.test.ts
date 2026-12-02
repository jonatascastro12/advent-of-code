// `bun test` checks every day against the example answers in its solution.ts.

import { expect, test } from "bun:test";
import { PARTS, listDays, loadDay } from "./lib/harness";

for (const day of await listDays()) {
  const { solution, examples } = await loadDay(day);

  for (const part of PARTS) {
    const solve = solution[part];
    const example = examples[part];
    const expected = solution.expected?.[part];
    if (!solve || example === undefined || expected === undefined) continue;

    test(`day ${day} ${part} matches the example`, async () => {
      expect(String(await solve(example))).toBe(String(expected));
    });
  }
}
