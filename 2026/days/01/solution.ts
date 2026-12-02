// Day 1: Dusty Shed
// https://adventofcode.com/2026/day/1

import { lines } from "../../lib/input";

// The answers the puzzle text gives for example.txt. Leave undefined to skip the check.
export const expected = { part1: undefined, part2: undefined };

export function part1(input: string) {
  const rows = lines(input);

  const counts: Record<number, number> = {};

  for (const row of rows) {
    counts[Number(row)] = (counts[Number(row)] || 0) + 1;
  }

  const sortedCounts = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([key, _]) => Number(key));
  return sortedCounts[0] * sortedCounts[1] * sortedCounts[2];
}

export function part2(input: string) {
  const rows = lines(input);

  const counts: Record<number, number> = {};

  for (const row of rows) {
    counts[Number(row)] = (counts[Number(row)] || 0) + 1;
  }

  const sortedCounts = Object.entries(counts)
    .sort((a, b) => a[1] - b[1])
    .map(([key, _]) => Number(key));
  return sortedCounts[0] * sortedCounts[1] * sortedCounts[2];
}
