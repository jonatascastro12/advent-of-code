// bun new [day]   scaffold a day (default: today's puzzle) and fetch its example and input.
// Safe to rerun: it only fills in what is missing, so rerun it to fetch an input later.

import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { DAYS, UsageError, YEAR, dayDir, pad, parseDay, puzzleUrl, readText } from "../lib/harness";

const session = process.env.AOC_SESSION;
const headers = {
  "User-Agent": process.env.AOC_USER_AGENT || "advent-of-code-harness (bun)",
  ...(session && { Cookie: `session=${session}` }),
};

/** Puzzles unlock at midnight US Eastern, so "today" is the date there. */
function todaysPuzzle(): number | undefined {
  const date = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date());
  const [year, month, day] = date.split("-").map(Number);
  return year === YEAR && month === 12 && day <= DAYS ? day : undefined;
}

async function get(url: string): Promise<string> {
  const response = await fetch(url, { headers });
  const body = await response.text();
  if (!response.ok) {
    // Plain-text errors explain themselves (404: not unlocked yet); a bad cookie gets an HTML 500.
    const detail = body.trimStart().startsWith("<") ? "." : `: ${body.trim().split("\n")[0]}`;
    const hint = session && response.status !== 404 ? " Is AOC_SESSION current?" : "";
    throw new Error(`HTTP ${response.status}${detail}${hint}`);
  }
  return body;
}

const decode = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");

/** The puzzle title and its first code block, which is usually the example. */
async function fetchPuzzle(day: number) {
  const html = await get(puzzleUrl(day));
  const title = html.match(/<h2>--- Day \d+: (.+?) ---<\/h2>/)?.[1];
  const example = html.match(/<pre><code>([\s\S]*?)<\/code><\/pre>/)?.[1];
  return { title: title && decode(title), example: example && decode(example) };
}

const template = (day: number, title: string | undefined) => `// Day ${day}${title ? `: ${title}` : ""}
// ${puzzleUrl(day)}

import { lines } from "../../lib/input";

// The answers the puzzle text gives for example.txt. Leave undefined to skip the check.
export const expected = { part1: undefined, part2: undefined };

export function part1(input: string) {
  const rows = lines(input);
  return undefined;
}

export function part2(input: string) {
  const rows = lines(input);
  return undefined;
}
`;

async function main() {
  const day = parseDay(process.argv[2]) ?? todaysPuzzle();
  if (day === undefined) throw new UsageError(`No puzzle unlocks today. Pass a day: bun new <1-${DAYS}>`);

  const dir = dayDir(day);
  const rel = (file: string) => `days/${pad(day)}/${file}`;
  await mkdir(dir, { recursive: true });

  const hasSolution = await Bun.file(join(dir, "solution.ts")).exists();
  const hasExample = (await readText(join(dir, "example.txt"))) !== undefined;

  // Only ask the site for what is missing.
  const puzzle =
    hasSolution && hasExample
      ? undefined
      : await fetchPuzzle(day).catch((error: Error) => {
          console.log(`  could not read the puzzle page: ${error.message}`);
          return undefined;
        });

  if (hasSolution) {
    console.log(`  kept     ${rel("solution.ts")}`);
  } else {
    await Bun.write(join(dir, "solution.ts"), template(day, puzzle?.title));
    console.log(`  created  ${rel("solution.ts")}`);
  }

  // Empty files are placeholders to paste into, and are refetched on the next run.
  if (hasExample) {
    console.log(`  kept     ${rel("example.txt")}`);
  } else if (puzzle?.example) {
    await Bun.write(join(dir, "example.txt"), puzzle.example);
    console.log(`  fetched  ${rel("example.txt")}  (first code block on the page, check it is the example)`);
  } else {
    await Bun.write(join(dir, "example.txt"), "");
    console.log(`  empty    ${rel("example.txt")}  (paste the example from the puzzle page)`);
  }

  if (await readText(join(dir, "input.txt"))) {
    console.log(`  kept     ${rel("input.txt")}`);
  } else {
    const input = session ? await get(`${puzzleUrl(day)}/input`).catch((error: Error) => error) : undefined;
    if (typeof input === "string") {
      await Bun.write(join(dir, "input.txt"), input);
      console.log(`  fetched  ${rel("input.txt")}  (${input.trimEnd().split("\n").length} lines)`);
    } else {
      await Bun.write(join(dir, "input.txt"), "");
      const why = input ? `download failed: ${input.message}` : "AOC_SESSION is not set, see .env.example.";
      console.log(`  empty    ${rel("input.txt")}  (${why} Or paste it from ${puzzleUrl(day)}/input)`);
    }
  }

  console.log(`\nNow: bun dev ${day}`);
}

main().catch((error) => {
  console.error(error instanceof UsageError ? error.message : error);
  process.exitCode = 1;
});
