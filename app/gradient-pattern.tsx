// Palette colours (defined in globals.css) laid out on a coarse grid, then
// blurred into a smooth gradient. Rows run left to right, top to bottom.
const PALETTE = {
  N: "var(--color-night-sky)",
  W: "var(--color-walnut)",
  D: "var(--color-desert-floor)",
  L: "var(--color-lawn-chair)",
  C: "var(--color-campfire)",
  R: "var(--color-title-red)",
  E: "var(--color-ember)",
  T: "var(--color-turquoise)",
};
const COLORS = [
  "LEELLTTLE",
  "DLLLTTTTL",
  "WWDTTTTTT",
  "CWNNWTTTD",
  "CCRRRCEEC",
  "ECRRRCEEC",
].map((row) => [...row].map((key) => PALETTE[key as keyof typeof PALETTE]));
const ROWS = COLORS.length;
const COLS = COLORS[0].length;
// Edge cells extend past the viewBox so the blur doesn't fade out at the sides.
const BLEED = 3;

export default function GradientPattern({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox={`0 0 ${COLS} ${ROWS}`}
      preserveAspectRatio="none"
    >
      <filter
        id="gradient-blur"
        filterUnits="userSpaceOnUse"
        x={-BLEED}
        y={-BLEED}
        width={COLS + BLEED * 2}
        height={ROWS + BLEED * 2}
        colorInterpolationFilters="sRGB"
      >
        <feGaussianBlur stdDeviation="0.75" />
      </filter>
      <g filter="url(#gradient-blur)" shapeRendering="crispEdges">
        {COLORS.flatMap((row, y) =>
          row.map((fill, x) => {
            const left = x === 0 ? -BLEED : x;
            const top = y === 0 ? -BLEED : y;
            const right = x === COLS - 1 ? COLS + BLEED : x + 1;
            const bottom = y === ROWS - 1 ? ROWS + BLEED : y + 1;
            return (
              <rect
                key={`${x}-${y}`}
                x={left}
                y={top}
                width={right - left}
                height={bottom - top}
                fill={fill}
              />
            );
          }),
        )}
      </g>
    </svg>
  );
}
