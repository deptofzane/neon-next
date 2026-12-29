// Film grain, dust and scratches laid over the whole page. Both are repeating
// tiles, so they stay the same size however big the screen is. From tablets up
// they're drawn at 85%, because a CSS pixel is physically bigger there than on a
// phone.

const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><filter id="n" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope="2.4" intercept="-0.7"/><feFuncG type="linear" slope="2.4" intercept="-0.7"/><feFuncB type="linear" slope="2.4" intercept="-0.7"/><feFuncA type="linear" slope="0" intercept="1"/></feComponentTransfer></filter><rect width="220" height="220" filter="url(#n)"/></svg>`,
)}")`;

// Seeded so the server renders the same specks every time.
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

const random = seeded(77);
const between = (min: number, max: number) =>
  Math.round((min + random() * (max - min)) * 10) / 10;

// x, y, length, curve and rotation of each mark, in a 400 x 860 area
const mark = (minLength: number, maxLength: number, left: number) => {
  const x = left + between(0, 400);
  const y = between(0, 860);
  const length = between(minLength, maxLength);
  const curve = between(-length / 4, length / 4);
  const rotation = between(0, 180);
  const opacity = between(0.2, 0.7);
  return `<path d="M${x} ${y}q${length / 2} ${curve} ${length} 0" transform="rotate(${rotation} ${x} ${y})" opacity="${opacity}"/>`;
};
const marks = (left: number) => [
  ...Array.from({ length: 170 }, () => mark(0.4, 3, left)),
  ...Array.from({ length: 16 }, () => mark(10, 30, left)),
];
// Two different areas side by side, so repeats are less noticeable on wide
// screens. The stroke is the palette's ember; CSS variables don't work in here.
const SCRATCHES = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="860" viewBox="0 0 800 860" fill="none" stroke="#f1c999" stroke-width="0.6" stroke-linecap="round">${[...marks(0), ...marks(400)].join("")}</svg>`,
)}")`;

export default function FilmTexture() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <div
        className="absolute inset-0 bg-size-[220px_220px] opacity-35 mix-blend-overlay sm:bg-size-[187px_187px]"
        style={{ backgroundImage: GRAIN }}
      />
      <div
        className="absolute inset-0 bg-size-[800px_860px] sm:bg-size-[680px_731px]"
        style={{ backgroundImage: SCRATCHES }}
      />
    </div>
  );
}
