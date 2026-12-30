// A simulated water surface: a grid of heights where every cell is pulled towards
// its neighbours. Waves spread, overlap and bounce off the edges by themselves.

const CELL = 3; // Size of a grid cell, in pixels
const STEPS_PER_SECOND = 120;
const WAVE_SPEED = 150; // Pixels per second. Keep under 250, or it blows up
const CALMING = 0.7; // How quickly waves die down; higher is sooner
const SMOOTHING = 0.004; // Softens tiny jagged waves
const FINGER = 16; // Radius of a touch, in pixels
const PRESS_DEPTH = 1.6; // How far a tap pushes the surface down
const DRAG_DEPTH = 0.13; // The same, for each few pixels of a drag

const gridSize = (width: number, height: number) => ({
  columns: Math.max(8, Math.round(width / CELL)),
  rows: Math.max(8, Math.round(height / CELL)),
});

type Surface = {
  columns: number;
  rows: number;
  heights: Float32Array;
  velocity: Float32Array;
};

/** When resizing, pass the old water's `waves()` and they carry on. */
export function createWater(width: number, height: number, previous?: Surface) {
  const { columns, rows } = gridSize(width, height);
  // Spread over the panel exactly, so cells may not be quite CELL wide
  const cellsPerX = columns / Math.max(width, 1);
  const cellsPerY = rows / Math.max(height, 1);
  let current = new Float32Array(columns * rows);
  let next = new Float32Array(columns * rows);
  const velocity = new Float32Array(columns * rows);
  const pull = (WAVE_SPEED / CELL / STEPS_PER_SECOND) ** 2;
  const keep = Math.exp(-CALMING / STEPS_PER_SECOND);
  let calm = true;
  let owed = 0; // Time not yet simulated

  if (previous) {
    // Lined up from the top left. Whatever no longer fits is cut off.
    const shared = Math.min(columns, previous.columns);
    for (let row = 0; row < Math.min(rows, previous.rows); row++) {
      const start = row * previous.columns;
      current.set(previous.heights.subarray(start, start + shared), row * columns);
      velocity.set(previous.velocity.subarray(start, start + shared), row * columns);
    }
    calm = false;
  }

  function push(x: number, y: number, depth: number) {
    const centreX = x * cellsPerX - 0.5;
    const centreY = y * cellsPerY - 0.5;
    const radius = FINGER / CELL;
    const reach = Math.ceil(radius * 3);
    const left = Math.max(0, Math.floor(centreX) - reach);
    const right = Math.min(columns - 1, Math.ceil(centreX) + reach);
    const top = Math.max(0, Math.floor(centreY) - reach);
    const bottom = Math.min(rows - 1, Math.ceil(centreY) + reach);
    for (let row = top; row <= bottom; row++) {
      for (let column = left; column <= right; column++) {
        const squared =
          ((column - centreX) ** 2 + (row - centreY) ** 2) / radius ** 2;
        // A dip with a raised rim, so no water is added or lost
        current[row * columns + column] -=
          depth * (1 - squared) * Math.exp(-squared);
      }
    }
    calm = false;
  }

  function step() {
    let most = 0;
    for (let row = 0; row < rows; row++) {
      const above = row === 0 ? 0 : -columns;
      const below = row === rows - 1 ? 0 : columns;
      for (let column = 0; column < columns; column++) {
        const i = row * columns + column;
        const before = column === 0 ? 0 : -1;
        const after = column === columns - 1 ? 0 : 1;
        // Beyond an edge counts as level with it, which makes waves bounce
        const difference =
          current[i + above] +
          current[i + below] +
          current[i + before] +
          current[i + after] -
          4 * current[i];
        velocity[i] = (velocity[i] + difference * pull) * keep;
        const moved = current[i] + velocity[i] + difference * SMOOTHING;
        next[i] = moved;
        most = Math.max(most, Math.abs(moved), Math.abs(velocity[i]));
      }
    }
    [current, next] = [next, current];
    if (most < 0.002) {
      current.fill(0);
      velocity.fill(0);
      calm = true;
    }
  }

  return {
    columns,
    rows,
    heights: () => current,
    waves: (): Surface | undefined =>
      calm ? undefined : { columns, rows, heights: current, velocity },
    fits(newWidth: number, newHeight: number) {
      const size = gridSize(newWidth, newHeight);
      return size.columns === columns && size.rows === rows;
    },
    press: (x: number, y: number) => push(x, y, PRESS_DEPTH),
    drag(fromX: number, fromY: number, toX: number, toY: number) {
      const steps = Math.max(1, Math.round(Math.hypot(toX - fromX, toY - fromY) / 4));
      for (let i = 1; i <= steps; i++) {
        const along = i / steps;
        push(
          fromX + (toX - fromX) * along,
          fromY + (toY - fromY) * along,
          DRAG_DEPTH,
        );
      }
    },
    /** Moves the water on. Returns whether the surface changed. */
    advance(seconds: number) {
      if (calm) {
        owed = 0;
        return false;
      }
      owed += seconds;
      while (owed >= 1 / STEPS_PER_SECOND) {
        owed -= 1 / STEPS_PER_SECOND;
        step();
      }
      return true;
    },
  };
}
