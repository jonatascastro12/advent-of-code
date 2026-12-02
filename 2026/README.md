# Advent of Code 2026

TypeScript on [Bun](https://bun.sh). Twelve days this year, December 1-12.

## Setup

```bash
bun install
cp .env.example .env   # then paste your adventofcode.com session cookie into it
```

The cookie is only used to download your puzzle input. Without it everything
else works; paste the input into `days/NN/input.txt` by hand.

## Each day

```bash
bun new        # scaffold today's puzzle: solution.ts, example.txt, input.txt
bun dev        # run the latest day, rerunning every time you save
```

Then write `part1` and `part2` in `days/NN/solution.ts`. Each takes the input
as a string and returns the answer; return `undefined` until it's ready.

Put the answers the puzzle gives for its example into `expected`, and every
run tells you whether your code reproduces them:

```
Part 1
  example  142 ✓  0.10ms
  input    54331  0.31ms
```

| Command | What it does |
| --- | --- |
| `bun new [day]` | Scaffold a day (default: today's). Safe to rerun; it only fills in what's missing. |
| `bun dev [day]` | Run a day (default: the latest) and rerun on save. |
| `bun day [day]` | Run it once. |
| `bun day -e` | Example only, for when the real input is slow. Works with `dev` too. |
| `bun test` | Check every day against its example answers. |
| `bun run typecheck` | Type-check everything. |

## Notes

- `example.txt` is the first code block on the puzzle page, which is usually
  the example. Check it, and fix it by hand when it isn't.
- If part 2 has its own example, save it as `example2.txt`.
- `lib/input.ts` has the parsing helpers (`lines`, `blocks`, `ints`, `grid`).
  Add your own as the month goes on.
- `input.txt` is gitignored: inputs are per-user and Advent of Code asks
  that they not be published.
