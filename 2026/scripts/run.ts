// bun day [day] [--example]   run a day's solution (default: the latest day)
// bun dev [day] [--example]   same, rerunning on every save

import {
  PARTS,
  UsageError,
  listDays,
  loadDay,
  parseDay,
  puzzleUrl,
  sameAnswer,
  type Answer,
  type Solve,
} from "../lib/harness";

const useColor = process.stdout.isTTY && !process.env.NO_COLOR;
const paint = (code: number) => (text: string) => (useColor ? `\x1b[${code}m${text}\x1b[0m` : text);
const bold = paint(1);
const dim = paint(2);
const red = paint(31);
const green = paint(32);

const formatTime = (ms: number) => (ms >= 1000 ? `${(ms / 1000).toFixed(2)}s` : `${ms.toFixed(2)}ms`);

async function report(label: string, solve: Solve, input: string | undefined, missing: string, expected?: Answer) {
  const prefix = `  ${label.padEnd(9)}`;
  if (input === undefined) {
    console.log(prefix + dim(missing));
    return;
  }

  const start = performance.now();
  let answer: Answer;
  try {
    answer = await solve(input);
  } catch (error) {
    console.log(prefix + red("threw"));
    console.error(error);
    process.exitCode = 1;
    return;
  }
  const time = dim(`  ${formatTime(performance.now() - start)}`);

  if (answer === undefined) {
    console.log(prefix + dim("no answer yet"));
    return;
  }

  let verdict = "";
  if (expected !== undefined) {
    const pass = sameAnswer(answer, expected);
    verdict = pass ? green(" ✓") : red(` ✗ expected ${expected}`);
    if (!pass) process.exitCode = 1;
  }
  console.log(prefix + bold(String(answer)) + verdict + time);
}

async function main() {
  const args = process.argv.slice(2);
  const exampleOnly = args.includes("--example") || args.includes("-e");
  const days = await listDays();
  const day = parseDay(args.find((arg) => !arg.startsWith("-"))) ?? days.at(-1);
  if (day === undefined) throw new UsageError("No days yet. Create one with: bun new");
  if (!days.includes(day)) throw new UsageError(`Day ${day} is not set up. Create it with: bun new ${day}`);

  const { solution, examples, input } = await loadDay(day);
  console.log(bold(`Day ${day}`) + dim(`  ${puzzleUrl(day)}`));

  for (const part of PARTS) {
    console.log(`\nPart ${part.at(-1)}`);
    const solve = solution[part];
    if (!solve) {
      console.log(dim(`  solution.ts does not export ${part}`));
      continue;
    }
    await report("example", solve, examples[part], "example.txt is empty", solution.expected?.[part]);
    if (!exampleOnly) {
      await report("input", solve, input, `input.txt is empty, fetch it with: bun new ${day}`);
    }
  }
}

main().catch((error) => {
  // Anything else is most likely a broken solution.ts, so show it in full.
  console.error(error instanceof UsageError ? error.message : error);
  process.exitCode = 1;
});
