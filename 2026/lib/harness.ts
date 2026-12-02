import { readdir } from "node:fs/promises";
import { join } from "node:path";

export const YEAR = 2026;
export const DAYS = 12; // 2026 runs December 1-12

const ROOT = join(import.meta.dir, "..");

export const PARTS = ["part1", "part2"] as const;
export type Part = (typeof PARTS)[number];
export type Answer = number | bigint | string | undefined;
export type Solve = (input: string) => Answer | Promise<Answer>;

/** What a days/NN/solution.ts exports. */
export type Solution = { [P in Part]?: Solve } & {
  expected?: { [P in Part]?: Answer };
};

export const pad = (day: number) => String(day).padStart(2, "0");
export const dayDir = (day: number) => join(ROOT, "days", pad(day));
export const puzzleUrl = (day: number) => `https://adventofcode.com/${YEAR}/day/${day}`;

/** A mistake in how a script was called: reported as one line, without a stack. */
export class UsageError extends Error {}

export function parseDay(arg: string | undefined): number | undefined {
  if (arg === undefined) return undefined;
  const day = Number(arg);
  if (!Number.isInteger(day) || day < 1 || day > DAYS) {
    throw new UsageError(`Day must be a number from 1 to ${DAYS}, got "${arg}".`);
  }
  return day;
}

/** Days that have been scaffolded, ascending. */
export async function listDays(): Promise<number[]> {
  const entries = await readdir(join(ROOT, "days")).catch(() => []);
  return entries
    .filter((name) => /^\d\d$/.test(name))
    .map(Number)
    .sort((a, b) => a - b);
}

/** File contents without trailing newlines; undefined when missing or empty. */
export async function readText(path: string): Promise<string | undefined> {
  // Imported rather than read, so `bun --watch` reruns when the file changes.
  const text: string | undefined = await import(path, { with: { type: "text" } }).then(
    (module) => module.default,
    () => undefined,
  );
  return text?.replace(/\n+$/, "") || undefined;
}

export async function loadDay(day: number) {
  const dir = dayDir(day);
  const solution: Solution = await import(join(dir, "solution.ts"));
  const example = await readText(join(dir, "example.txt"));
  // Part 2 sometimes comes with its own example: save it as example2.txt.
  const example2 = await readText(join(dir, "example2.txt"));
  const input = await readText(join(dir, "input.txt"));
  return { solution, examples: { part1: example, part2: example2 ?? example }, input };
}

/** Compared as text, so 142, 142n and "142" all agree. */
export const sameAnswer = (a: Answer, b: Answer) => String(a) === String(b);
