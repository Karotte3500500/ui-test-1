"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import { drawMosaicScene } from "./mosaic-scene";
import styles from "./rich-mosaic-trail.module.css";

type Point = { x: number; y: number; vx: number; vy: number };
type Echo = { x: number; y: number; time: number };

const RESTORE_DURATION = 400;
const ECHO_DURATION = 160;

function drawTiles(
  context: CanvasRenderingContext2D,
  pixels: ImageData,
  point: Point,
  radius: number,
  blockSize: number,
  opacity: number,
  colorFringe = false,
) {
  if (radius <= 0 || opacity <= 0) return;
  context.save();
  context.beginPath();
  context.arc(point.x, point.y, radius, 0, Math.PI * 2);
  context.clip();

  const startX = Math.floor((point.x - radius) / blockSize) * blockSize;
  const startY = Math.floor((point.y - radius) / blockSize) * blockSize;
  for (let y = startY; y < point.y + radius; y += blockSize) {
    for (let x = startX; x < point.x + radius; x += blockSize) {
      const centerX = x + blockSize / 2;
      const centerY = y + blockSize / 2;
      const distance = Math.hypot(centerX - point.x, centerY - point.y);
      if (distance >= radius) continue;

      const strength = 1 - distance / radius;
      const column = Math.floor(x / blockSize);
      const row = Math.floor(y / blockSize);
      const seed = (column * 17 + row * 29) % 7;
      const scatterX = ((seed % 5) - 2) * 5 * strength + point.vx * strength;
      const scatterY = ((seed % 3) - 1) * 5 * strength + point.vy * strength;
      const sampleX = Math.max(0, Math.min(pixels.width - 1, Math.round(centerX + scatterX)));
      const sampleY = Math.max(0, Math.min(pixels.height - 1, Math.round(centerY + scatterY)));
      const index = (sampleY * pixels.width + sampleX) * 4;
      const drawX = x + scatterX * 0.45;
      const drawY = y + scatterY * 0.45;

      context.globalAlpha = opacity * Math.min(1, (radius - distance) / Math.max(8, blockSize));
      context.fillStyle = `rgb(${pixels.data[index]} ${pixels.data[index + 1]} ${pixels.data[index + 2]})`;
      context.fillRect(drawX, drawY, blockSize, blockSize);
      if (colorFringe && seed === 0) {
        context.strokeStyle = "#ff718e";
        context.lineWidth = 1;
        context.strokeRect(drawX - 2, drawY, blockSize, blockSize);
        context.strokeStyle = "#56e6e8";
        context.strokeRect(drawX + 2, drawY, blockSize, blockSize);
      }
    }
  }
  context.restore();
}

function drawEffect(
  canvas: HTMLCanvasElement,
  pixels: ImageData,
  point: Point,
  echoes: Echo[],
  now: number,
  restoreProgress: number,
  reducedMotion: boolean,
) {
  const context = canvas.getContext("2d");
  if (!context) return;
  context.clearRect(0, 0, canvas.width, canvas.height);

  if (reducedMotion) {
    drawTiles(context, pixels, { ...point, vx: 0, vy: 0 }, 92, 13, 1);
    return;
  }

  const scale = 1 - restoreProgress;
  for (const echo of echoes) {
    const age = now - echo.time;
    if (age < ECHO_DURATION) {
      drawTiles(context, pixels, { ...echo, vx: 0, vy: 0 }, 58 * scale, 10, (1 - age / ECHO_DURATION) * 0.36);
    }
  }
  drawTiles(context, pixels, point, 110 * scale, 6, 0.55);
  drawTiles(context, pixels, point, 78 * scale, 10, 0.85);
  drawTiles(context, pixels, point, 48 * scale, 18, 1, true);
}

export default function RichMosaicTrail() {
  const stageRef = useRef<HTMLDivElement>(null);
  const baseRef = useRef<HTMLCanvasElement>(null);
  const effectRef = useRef<HTMLCanvasElement>(null);
  const sourceRef = useRef<HTMLCanvasElement | null>(null);
  const pixelsRef = useRef<ImageData | null>(null);
  const pointRef = useRef<Point | null>(null);
  const echoesRef = useRef<Echo[]>([]);
  const activeRef = useRef(false);
  const exitTimeRef = useRef<number | null>(null);
  const reducedMotionRef = useRef(false);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const base = baseRef.current;
    const effect = effectRef.current;
    if (!stage || !base || !effect) return;
    const source = document.createElement("canvas");
    sourceRef.current = source;

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      pixelsRef.current = drawMosaicScene(source, rect.width, rect.height);
      base.width = effect.width = source.width;
      base.height = effect.height = source.height;
      base.getContext("2d")?.drawImage(source, 0, 0);
      const point = pointRef.current;
      if (point && pixelsRef.current && activeRef.current) {
        drawEffect(effect, pixelsRef.current, point, [], performance.now(), 0, reducedMotionRef.current);
      }
    };

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => { reducedMotionRef.current = motionQuery.matches; };
    updateMotion();
    motionQuery.addEventListener("change", updateMotion);
    const observer = new ResizeObserver(resize);
    observer.observe(stage);
    resize();
    return () => {
      observer.disconnect();
      motionQuery.removeEventListener("change", updateMotion);
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    };
  }, []);

  function scheduleFrame() {
    if (frameRef.current === null) frameRef.current = requestAnimationFrame(renderFrame);
  }

  function renderFrame(now: number) {
    frameRef.current = null;
    const effect = effectRef.current;
    const pixels = pixelsRef.current;
    const point = pointRef.current;
    if (!effect || !pixels || !point) return;

    echoesRef.current = echoesRef.current.filter((echo) => now - echo.time < ECHO_DURATION);
    const progress = activeRef.current || exitTimeRef.current === null
      ? 0
      : Math.min(1, (now - exitTimeRef.current) / RESTORE_DURATION);
    drawEffect(effect, pixels, point, echoesRef.current, now, progress, reducedMotionRef.current);

    if (!activeRef.current && progress >= 1) {
      pointRef.current = null;
      echoesRef.current = [];
      exitTimeRef.current = null;
    } else if ((!activeRef.current && exitTimeRef.current !== null) || echoesRef.current.length > 0) {
      scheduleFrame();
    }
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const previous = pointRef.current;
    const now = performance.now();
    if (previous && activeRef.current && Math.hypot(x - previous.x, y - previous.y) > 9) {
      echoesRef.current.push({ x: previous.x, y: previous.y, time: now });
      echoesRef.current = echoesRef.current.slice(-8);
    }
    pointRef.current = {
      x,
      y,
      vx: previous ? Math.max(-8, Math.min(8, (x - previous.x) / 3)) : 0,
      vy: previous ? Math.max(-8, Math.min(8, (y - previous.y) / 3)) : 0,
    };
    activeRef.current = true;
    exitTimeRef.current = null;
    scheduleFrame();
  }

  function handlePointerLeave() {
    activeRef.current = false;
    if (reducedMotionRef.current) {
      effectRef.current?.getContext("2d")?.clearRect(0, 0, effectRef.current.width, effectRef.current.height);
      pointRef.current = null;
      echoesRef.current = [];
      return;
    }
    exitTimeRef.current = performance.now();
    scheduleFrame();
  }

  return (
    <div
      ref={stageRef}
      className={styles.stage}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      role="img"
      aria-label="カーソル周辺のモザイクが散り、離れると再構築される背景"
    >
      <canvas ref={baseRef} className={styles.canvas} aria-hidden="true" />
      <canvas ref={effectRef} className={styles.effect} aria-hidden="true" />
    </div>
  );
}
