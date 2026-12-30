"use client";

import { useEffect, useImperativeHandle, useRef, type PointerEvent } from "react";
import {
  BASE,
  BEND,
  BLOBS,
  FADE_SECONDS,
  HEIGHT,
  SPEED,
  THEMES,
  VERTEX,
  WANDER,
  WIDTH,
  type GradientFlowProps,
  type GradientTheme,
} from "./gradient-flow";
import { createWater } from "./water";

// The home page's gradient: GradientFlow's colours and motion, seen through a
// simulated water surface (water.ts). Needs WebGL 2; without it the CSS background shows.

const WATER_BEND = 0.11; // How far the surface bends the colours; 0 is none
const WATER_SHINE = 0.9; // How strongly slopes are lit and shaded; 0 is none
const WATER_GLINT = 0.35; // Bright glints where the surface faces the light

const FRAGMENT = `
precision highp float;
varying vec2 uv;
uniform float time;
uniform float bend;
uniform float wander;
uniform vec3 base[4];
uniform vec3 colors[${BLOBS.length}];
uniform vec4 blobs[${BLOBS.length}]; // centre x, y and radius x, y
uniform sampler2D water; // surface height
uniform vec2 cell; // size of one water cell, in uv
uniform vec2 panel; // panel size in panel heights

float surface(float x, float y) {
  return texture2D(water, uv + vec2(x, y) * cell).r;
}

void main() {
  vec2 slope = vec2(
    surface(1.0, 0.0) - surface(-1.0, 0.0),
    surface(0.0, 1.0) - surface(0.0, -1.0)
  );
  vec2 p = uv + slope * ${WATER_BEND.toFixed(4)} / panel;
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

  // Lit from the top left
  color += dot(slope, vec2(0.6, 0.8)) * ${WATER_SHINE.toFixed(3)};
  vec3 normal = normalize(vec3(-slope * 3.0, 1.0));
  float glint = max(dot(normal, normalize(vec3(-0.45, -0.6, 1.0))), 0.0);
  color += pow(glint, 60.0) * smoothstep(0.02, 0.15, length(slope)) * ${WATER_GLINT.toFixed(3)};
  gl_FragColor = vec4(color, 1.0);
}`;

function createProgram(gl: WebGL2RenderingContext) {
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
  console.error("WaterFlow shader failed:", gl.getProgramInfoLog(program));
  return null;
}

export default function WaterFlow({
  ref,
  theme = "original",
  ripples = false,
  className = "",
}: GradientFlowProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const showThemeRef = useRef<((theme: GradientTheme) => void) | null>(null);
  const waterRef = useRef<{
    press: (clientX: number, clientY: number) => void;
    drag: (fromX: number, fromY: number, toX: number, toY: number) => void;
  } | null>(null);
  // Where each finger (or the mouse) last was
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl2", {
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
      BLOBS.flatMap(({ x, y, w, h }) => [x, y, w / 2, h / 2].map((n) => n / 100)),
    );
    gl.uniform1f(uniform("bend"), BEND);
    gl.uniform1f(uniform("wander"), WANDER);
    const time = uniform("time");

    // The water's height is sent to the shader as a texture on every frame that
    // it's moving. When the panel changes size it's remade,
    // keeping its waves.
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    let water = createWater(canvas.clientWidth, canvas.clientHeight);
    const uploadWater = () =>
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.R16F,
        water.columns,
        water.rows,
        0,
        gl.RED,
        gl.FLOAT,
        water.heights(),
      );
    const fitWater = () => {
      const { clientWidth, clientHeight } = canvas;
      water = createWater(clientWidth, clientHeight, water.waves());
      gl.uniform2f(uniform("cell"), 1 / water.columns, 1 / water.rows);
      gl.uniform2f(uniform("panel"), clientWidth / clientHeight, 1);
      uploadWater();
    };
    const refitWater = () => {
      if (!water.fits(canvas.clientWidth, canvas.clientHeight)) fitWater();
    };
    fitWater();

    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true;
    let frame = 0;
    let elapsed = 0;
    let last: number | null = null;
    let current = themeColors("original");
    let from = current;
    let to = current;
    let fade = 1; // Progress from one theme to the next, 0 to 1

    const draw = (now: number) => {
      const seconds = last === null ? 0 : Math.min(now - last, 100) / 1000;
      last = now;
      elapsed += seconds;
      fade = reducedMotion.matches ? 1 : Math.min(fade + seconds / FADE_SECONDS, 1);
      const eased = fade * fade * (3 - 2 * fade);
      current = from.map((value, i) => value + (to[i] - value) * eased);
      gl.uniform3fv(base, current.slice(0, BASE.length * 3));
      gl.uniform3fv(colors, current.slice(BASE.length * 3));
      gl.uniform1f(time, elapsed * SPEED);
      if (water.advance(seconds)) uploadWater();
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (visible && !reducedMotion.matches) frame = requestAnimationFrame(draw);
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

    waterRef.current = {
      press: (clientX, clientY) => {
        if (reducedMotion.matches) return;
        refitWater(); // The panel may have only just changed size
        const { left, top } = canvas.getBoundingClientRect();
        water.press(clientX - left, clientY - top);
      },
      drag: (fromX, fromY, toX, toY) => {
        if (reducedMotion.matches) return;
        const { left, top } = canvas.getBoundingClientRect();
        water.drag(fromX - left, fromY - top, toX - left, toY - top);
      },
    };

    draw(performance.now()); // First frame straight away, so it never shows blank

    // Stop drawing while scrolled out of view
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      restart();
    });
    observer.observe(canvas);
    const resizeObserver = new ResizeObserver(refitWater);
    resizeObserver.observe(canvas);
    reducedMotion.addEventListener("change", restart);
    return () => {
      showThemeRef.current = null;
      waterRef.current = null;
      cancelAnimationFrame(frame);
      observer.disconnect();
      resizeObserver.disconnect();
      reducedMotion.removeEventListener("change", restart);
    };
  }, []);

  useEffect(() => showThemeRef.current?.(theme), [theme]);

  useImperativeHandle(ref, () => ({
    ripple: (clientX, clientY) => waterRef.current?.press(clientX, clientY),
  }), []);

  function onPointerDown(e: PointerEvent) {
    if (!ripples || e.button !== 0) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    waterRef.current?.press(e.clientX, e.clientY);
  }

  function onPointerMove(e: PointerEvent) {
    const last = pointersRef.current.get(e.pointerId);
    if (!last) return;
    if (!ripples || e.buttons === 0) return onPointerEnd(e);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    waterRef.current?.drag(last.x, last.y, e.clientX, e.clientY);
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
