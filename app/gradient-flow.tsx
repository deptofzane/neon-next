"use client";

import {
  useEffect,
  useImperativeHandle,
  useRef,
  type PointerEvent,
  type Ref,
} from "react";

// The simpler ripple version of the home page's gradient. It isn't shown at the
// moment, but WaterFlow takes its colours, themes and motion from here. To switch
// back, use GradientFlow in place of WaterFlow in home-views.tsx.
//
// Animated gradient in the palette colours from globals.css. Soft blobs of colour
// are warped by layered waves, so they bend and fold into each other. With
// `ripples` on, touching or dragging across it sends out rings like water.

export const SPEED = 1; // 2 is twice as fast
export const BEND = 1; // How strongly the waves distort the picture; 0 is none
export const WANDER = 0.12; // How far blobs roam, as a fraction of the panel
export const FADE_SECONDS = 1; // How long a change of theme takes

const RIPPLE_BEND = 0.022; // How far a ripple pushes the colours; 0 is none
const RIPPLE_SHINE = 0.13; // How much light a ripple catches; 0 is none
const RIPPLE_SPEED = 0.32; // Panel heights a ring travels per second
const RIPPLE_SECONDS = 3; // How long a ripple lasts
const DRAG_SPACING = 28; // Pixels between ripples while dragging
const DRAG_STRENGTH = 0.45; // Ripples in a drag, compared with a tap
const MAX_RIPPLES = 16; // Beyond this, new ripples replace the oldest

// Painted back to front. x, y: centre, and w, h: size, as percentages of the panel.
export const BLOBS = [
  { color: "lawn-chair", x: 35, y: 8, w: 150, h: 90 },
  { color: "ember", x: 22, y: 4, w: 75, h: 60 },
  { color: "ember", x: 100, y: 4, w: 75, h: 65 },
  { color: "turquoise", x: 70, y: 32, w: 100, h: 115 },
  { color: "campfire", x: 0, y: 78, w: 110, h: 85 },
  { color: "campfire", x: 100, y: 88, w: 90, h: 80 },
  { color: "title-red", x: 40, y: 92, w: 105, h: 85 },
  { color: "walnut", x: 32, y: 54, w: 110, h: 50 },
  { color: "ember", x: 78, y: 90, w: 60, h: 70 },
];

// Matches the background of .gradient-flow in globals.css
export const BASE = ["lawn-chair", "desert-floor", "walnut", "title-red"];

export type GradientTheme =
  | "original"
  | "ember"
  | "turquoise"
  | "walnut"
  | "title-red";

// Colours for BASE and BLOBS, in the same order. Each theme is mostly its own
// colour. The rest are picked so overlay text stays readable on all of them:
// dark text on ember, cream on the others.
export const THEMES: Record<
  GradientTheme,
  { base: string[]; blobs: string[] }
> = {
  original: { base: BASE, blobs: BLOBS.map(({ color }) => color) },
  ember: {
    base: ["ember", "lawn-chair", "ember", "campfire"],
    blobs: [
      "ember",
      "lawn-chair",
      "ember",
      "ember",
      "campfire",
      "ember",
      "ember",
      "ember",
      "lawn-chair",
    ],
  },
  turquoise: {
    base: ["turquoise", "turquoise", "walnut", "turquoise"],
    blobs: [
      "turquoise",
      "walnut",
      "turquoise",
      "turquoise",
      "title-red",
      "turquoise",
      "turquoise",
      "turquoise",
      "walnut",
    ],
  },
  walnut: {
    base: ["walnut", "walnut", "turquoise", "walnut"],
    blobs: [
      "walnut",
      "turquoise",
      "walnut",
      "walnut",
      "turquoise",
      "walnut",
      "walnut",
      "walnut",
      "walnut",
    ],
  },
  "title-red": {
    base: ["title-red", "title-red", "walnut", "title-red"],
    blobs: [
      "title-red",
      "walnut",
      "title-red",
      "title-red",
      "walnut",
      "title-red",
      "title-red",
      "title-red",
      "walnut",
    ],
  },
};

// The image is soft, so a small canvas scaled up by CSS looks the same as a
// full-size one and is far cheaper to draw. Ripples are the finest detail in it.
export const WIDTH = 320;
export const HEIGHT = 400;

export const VERTEX = `
attribute vec2 position;
varying vec2 uv;
void main() {
  uv = vec2(position.x, -position.y) * 0.5 + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}`;

const FRAGMENT = `
precision highp float;
varying vec2 uv;
uniform float time;
uniform float bend;
uniform float wander;
uniform vec3 base[4];
uniform vec3 colors[${BLOBS.length}];
uniform vec4 blobs[${BLOBS.length}]; // centre x, y and radius x, y
uniform vec4 ripples[${MAX_RIPPLES}]; // centre x, y, age in seconds and strength
uniform vec2 panel; // panel size in panel heights, which keeps rings round

void main() {
  vec2 push = vec2(0.0);
  float light = 0.0;
  for (int i = 0; i < ${MAX_RIPPLES}; i++) {
    float age = ripples[i].z;
    if (ripples[i].w == 0.0 || age > ${RIPPLE_SECONDS.toFixed(1)}) continue;
    vec2 offset = (uv - ripples[i].xy) * panel;
    float distance = length(offset);
    vec2 outward = offset / max(distance, 0.001);
    // Waves are steepest at the leading edge and die away behind it
    float behind = age * ${RIPPLE_SPEED.toFixed(3)} - distance;
    float ring = exp(-behind * behind * (behind > 0.0 ? 90.0 : 900.0));
    float life = 1.0 - age / ${RIPPLE_SECONDS.toFixed(1)};
    float wave = ripples[i].w * ring * life * life * sin(behind * 62.0);
    // Ease in around the centre, where the direction flips
    wave *= smoothstep(0.0, 0.03, distance);
    push += outward * wave;
    light += wave * dot(outward, vec2(-0.6, -0.8)); // Lit from the top left
  }

  vec2 p = uv - push * ${RIPPLE_BEND.toFixed(4)} / panel;
  // Each pass bends the result of the one before, which makes the folds
  p.x += bend * 0.13 * sin(p.y * 4.0 + time * 0.45);
  p.y += bend * 0.11 * sin(p.x * 4.6 - time * 0.38 + 1.7);
  p.x += bend * 0.07 * sin(p.y * 8.5 - time * 0.56 + 4.1);
  p.y += bend * 0.05 * sin(p.x * 9.5 + time * 0.49 + 2.6);

  vec3 color = mix(base[0], base[1], smoothstep(0.0, 0.3, p.y));
  color = mix(color, base[2], smoothstep(0.3, 0.55, p.y));
  color = mix(color, base[3], smoothstep(0.55, 1.0, p.y));

  for (int i = 0; i < ${BLOBS.length}; i++) {
    float n = float(i);
    vec2 centre = blobs[i].xy + wander * vec2(
      sin(time * (0.23 + 0.02 * n) + n * 2.4),
      cos(time * (0.31 - 0.015 * n) + n * 1.7)
    );
    float distance = length((p - centre) / blobs[i].zw);
    color = mix(color, colors[i], 1.0 - smoothstep(0.0, 1.0, distance));
  }
  color += light * ${RIPPLE_SHINE.toFixed(3)};
  gl_FragColor = vec4(color, 1.0);
}`;

function createProgram(gl: WebGLRenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  console.error("GradientFlow shader failed:", gl.getProgramInfoLog(program));
  return null;
}

export type GradientFlowHandle = {
  /** Start a ripple at a point on the screen */
  ripple: (clientX: number, clientY: number) => void;
};

export type GradientFlowProps = {
  ref?: Ref<GradientFlowHandle>;
  theme?: GradientTheme;
  /** Ripple where the visitor touches, clicks or drags */
  ripples?: boolean;
  className?: string;
};

export default function GradientFlow({
  ref,
  theme = "original",
  ripples = false,
  className = "",
}: GradientFlowProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const showThemeRef = useRef<((theme: GradientTheme) => void) | null>(null);
  const addRippleRef = useRef<
    ((clientX: number, clientY: number, strength: number) => void) | null
  >(null);
  // Where each finger (or the mouse) last made a ripple
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl", {
      alpha: false,
      preserveDrawingBuffer: true, // Keeps the last frame while paused
    });
    if (!canvas || !gl) return; // The CSS background stays visible
    const program = createProgram(gl);
    if (!program) return;
    gl.useProgram(program);

    // One oversized triangle that covers the canvas
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    // Read the palette from globals.css (six-digit hex values)
    const css = getComputedStyle(document.documentElement);
    const rgb = (name: string) => {
      const hex = css.getPropertyValue(`--color-${name}`).trim().slice(1);
      return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    };
    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const themeColors = (name: GradientTheme) =>
      [...THEMES[name].base, ...THEMES[name].blobs].flatMap(rgb);
    const base = uniform("base");
    const colors = uniform("colors");
    gl.uniform4fv(
      uniform("blobs"),
      BLOBS.flatMap(({ x, y, w, h }) =>
        [x, y, w / 2, h / 2].map((n) => n / 100),
      ),
    );
    gl.uniform1f(uniform("bend"), BEND);
    gl.uniform1f(uniform("wander"), WANDER);
    const time = uniform("time");
    const rippleData = uniform("ripples");
    const panel = uniform("panel");
    gl.uniform2f(panel, WIDTH / HEIGHT, 1);

    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true;
    let frame = 0;
    let elapsed = 0;
    let last: number | null = null;
    let current = themeColors("original");
    let from = current;
    let to = current;
    let fade = 1; // Progress from one theme to the next, 0 to 1
    const rippleList = Array.from({ length: MAX_RIPPLES }, () => ({
      x: 0,
      y: 0,
      start: 0,
      strength: 0,
    }));
    let nextRipple = 0;

    const draw = (now: number) => {
      const seconds = last === null ? 0 : Math.min(now - last, 100) / 1000;
      last = now;
      elapsed += seconds;
      fade = reducedMotion.matches
        ? 1
        : Math.min(fade + seconds / FADE_SECONDS, 1);
      const eased = fade * fade * (3 - 2 * fade);
      current = from.map((value, i) => value + (to[i] - value) * eased);
      gl.uniform3fv(base, current.slice(0, BASE.length * 3));
      gl.uniform3fv(colors, current.slice(BASE.length * 3));
      gl.uniform1f(time, elapsed * SPEED);
      gl.uniform4fv(
        rippleData,
        rippleList.flatMap(({ x, y, start, strength }) => [
          x,
          y,
          elapsed - start,
          strength,
        ]),
      );
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (visible && !reducedMotion.matches)
        frame = requestAnimationFrame(draw);
    };
    const restart = () => {
      cancelAnimationFrame(frame);
      last = null;
      frame = requestAnimationFrame(draw);
    };

    showThemeRef.current = (name) => {
      from = current; // Start from what's on screen, even part way through a fade
      to = themeColors(name);
      fade = 0;
      restart();
    };

    addRippleRef.current = (clientX, clientY, strength) => {
      if (reducedMotion.matches) return;
      const { left, top, width, height } = canvas.getBoundingClientRect();
      gl.uniform2f(panel, width / height, 1);
      rippleList[nextRipple] = {
        x: (clientX - left) / width,
        y: (clientY - top) / height,
        start: elapsed,
        strength,
      };
      nextRipple = (nextRipple + 1) % MAX_RIPPLES;
    };

    draw(performance.now()); // First frame straight away, so it never shows blank

    // Stop drawing while scrolled out of view
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      restart();
    });
    observer.observe(canvas);
    reducedMotion.addEventListener("change", restart);
    return () => {
      showThemeRef.current = null;
      addRippleRef.current = null;
      cancelAnimationFrame(frame);
      observer.disconnect();
      reducedMotion.removeEventListener("change", restart);
    };
  }, []);

  useEffect(() => showThemeRef.current?.(theme), [theme]);

  useImperativeHandle(
    ref,
    () => ({
      ripple: (clientX, clientY) => addRippleRef.current?.(clientX, clientY, 1),
    }),
    [],
  );

  function onPointerDown(e: PointerEvent) {
    if (!ripples || e.button !== 0) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    addRippleRef.current?.(e.clientX, e.clientY, 1);
  }

  function onPointerMove(e: PointerEvent) {
    const last = pointersRef.current.get(e.pointerId);
    if (!last) return;
    if (!ripples || e.buttons === 0) return onPointerEnd(e);
    if (Math.hypot(e.clientX - last.x, e.clientY - last.y) < DRAG_SPACING)
      return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    addRippleRef.current?.(e.clientX, e.clientY, DRAG_STRENGTH);
  }

  function onPointerEnd(e: PointerEvent) {
    pointersRef.current.delete(e.pointerId);
  }

  // `touch-none` lets a finger drag ripples in any direction without the browser
  // taking over to scroll. Pass `touch-pan-y` where the page needs to scroll.
  return (
    <div
      aria-hidden="true"
      className={`gradient-flow touch-none select-none ${className}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
    >
      <canvas
        ref={canvasRef}
        width={WIDTH}
        height={HEIGHT}
        className="block h-full w-full"
      />
    </div>
  );
}
