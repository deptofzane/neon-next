// Film grain, dust and scratches laid over the whole page.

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

// x, y, length, curve and rotation of each mark, in a 400 x 860 frame
const mark = (minLength: number, maxLength: number) => {
  const x = between(0, 400);
  const y = between(0, 860);
  const length = between(minLength, maxLength);
  return {
    d: `M${x} ${y}q${length / 2} ${between(-length / 4, length / 4)} ${length} 0`,
    transform: `rotate(${between(0, 180)} ${x} ${y})`,
    opacity: between(0.2, 0.7),
  };
};
const MARKS = [
  ...Array.from({ length: 170 }, () => mark(0.4, 3)),
  ...Array.from({ length: 16 }, () => mark(10, 30)),
];

export default function FilmTexture() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <div
        className="absolute inset-0 opacity-35 mix-blend-overlay"
        style={{ backgroundImage: GRAIN }}
      />
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 400 860"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        stroke="var(--color-ember)"
        strokeWidth="0.6"
        strokeLinecap="round"
      >
        {MARKS.map((attributes, i) => (
          <path key={i} {...attributes} />
        ))}
      </svg>
    </div>
  );
}
