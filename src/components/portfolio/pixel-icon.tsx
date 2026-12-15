/**
 * Little pixel drawings beside each section's label. "#" is a square, "+" a
 * square that twinkles (softly, and only with motion on), "." is empty.
 */
const ICONS = {
  // A browser window: the work.
  window: [
    "#########",
    "#+#.#...#",
    "#########",
    "#.......#",
    "#.###...#",
    "#.......#",
    "#.##.+#.#",
    "#.......#",
    "#########",
  ],
  // A pointer clicking: what I do.
  pointer: [
    "#........",
    "##.......",
    "#+#......",
    "#..#.....",
    "#...#..+.",
    "#..###...",
    "#.#.#..+.",
    "##..#....",
    "#....#...",
  ],
  // Steps going up: the process.
  steps: [
    "........+",
    ".......##",
    "......###",
    ".....####",
    "...+.####",
    "...######",
    ".+.######",
    "#########",
    "#########",
  ],
  // A face: about me.
  face: [
    "..#####..",
    ".#.....#.",
    "#.......#",
    "#.#...#.#",
    "#.......#",
    "#.+...+.#",
    "#..###..#",
    ".#.....#.",
    "..#####..",
  ],
  // Two speech bubbles: reviews.
  speech: [
    "######...",
    "#....#...",
    "#.++.#...",
    "##.###...",
    "#..######",
    "...#....#",
    "...#.++.#",
    "...###.##",
    ".......#.",
  ],
  // A question mark: the FAQ.
  question: [
    "..#####..",
    ".##...##.",
    ".#.....#.",
    "......##.",
    "....##...",
    "...##....",
    "...#.....",
    ".........",
    "...+.....",
  ],
  // An envelope: contact.
  mail: [
    "#########",
    "##.....##",
    "#.#...#.#",
    "#..#+#..#",
    "#...#...#",
    "#.......#",
    "#.......#",
    "#.......#",
    "#########",
  ],
  // A box with a star: packages.
  box: [
    "....+....",
    "...###...",
    ".#######.",
    "#...#...#",
    "#########",
    "#...#...#",
    "#...+...#",
    "#...#...#",
    "#########",
  ],
  // A slider: before and after.
  slider: [
    "####.####",
    "#...#...#",
    "#.+.#...#",
    "#...##..#",
    "#..###..#",
    "#...##..#",
    "#...#.+.#",
    "#...#...#",
    "####.####",
  ],
} as const;

export type PixelIconName = keyof typeof ICONS;

export function PixelIcon({
  name,
  className = "",
}: {
  name: PixelIconName;
  className?: string;
}) {
  const rows = ICONS[name];
  const squares = (match: string, fill: string) =>
    rows.flatMap((row, y) =>
      [...row].map((cell, x) =>
        cell === match ? (
          <rect
            key={`${x}-${y}`}
            x={x + 0.08}
            y={y + 0.08}
            width={0.84}
            height={0.84}
            className={fill}
          />
        ) : null,
      ),
    );
  // The twinkling squares are a drawing of their own on top, in a box that
  // fades as a whole: the graphics chip does that without redrawing anything
  // (it won't for parts of a drawing, or for the drawing itself).
  return (
    <div
      aria-hidden="true"
      className={`relative size-9 shrink-0 text-cream ${className}`}
    >
      <svg
        viewBox="0 0 9 9"
        shapeRendering="crispEdges"
        className="absolute inset-0 size-full"
      >
        {squares("#", "fill-current")}
      </svg>
      <div className="pixel-twinkle absolute inset-0">
        <svg
          viewBox="0 0 9 9"
          shapeRendering="crispEdges"
          className="size-full"
        >
          {squares("+", "fill-ember")}
        </svg>
      </div>
    </div>
  );
}
