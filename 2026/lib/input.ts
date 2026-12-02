// Parsing helpers. Inputs arrive with trailing newlines already stripped.

export const lines = (input: string) => input.split("\n");

/** Groups separated by a blank line. */
export const blocks = (input: string) => input.split("\n\n");

/** Every integer in the text, in order: "x=3, y=-12" -> [3, -12]. */
export const ints = (text: string) => (text.match(/-?\d+/g) ?? []).map(Number);

/** Character grid, indexed as grid[y][x]. */
export const grid = (input: string) => lines(input).map((row) => [...row]);
