"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import { drawMosaicScene } from "./mosaic-scene";
import styles from "./mosaic-trail.module.css";

const RADIUS = 92;
const BLOCK_SIZE = 13;

function drawMosaic(
  canvas: HTMLCanvasElement,
  source: HTMLCanvasElement,
  pixels: ImageData,
  pointerX: number,
  pointerY: number,
) {
  const context = canvas.getContext("2d");
  if (!context) return;
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.drawImage(source, 0, 0);
  context.save();
  context.beginPath();
  context.arc(pointerX, pointerY, RADIUS, 0, Math.PI * 2);
  context.clip();

  const startX = Math.floor((pointerX - RADIUS) / BLOCK_SIZE) * BLOCK_SIZE;
  const startY = Math.floor((pointerY - RADIUS) / BLOCK_SIZE) * BLOCK_SIZE;
  for (let y = startY; y < pointerY + RADIUS; y += BLOCK_SIZE) {
    for (let x = startX; x < pointerX + RADIUS; x += BLOCK_SIZE) {
      const centerX = x + BLOCK_SIZE / 2;
      const centerY = y + BLOCK_SIZE / 2;
      const distance = Math.hypot(centerX - pointerX, centerY - pointerY);
      if (distance > RADIUS) continue;

      const strength = 1 - distance / RADIUS;
      const tileX = Math.floor(x / BLOCK_SIZE);
      const tileY = Math.floor(y / BLOCK_SIZE);
      const offsetX = ((tileX * 17 + tileY * 7) % 5 - 2) * 9 * strength;
      const offsetY = ((tileX * 11 + tileY * 19) % 5 - 2) * 9 * strength;
      const sampleX = Math.max(0, Math.min(pixels.width - 1, Math.round(centerX + offsetX)));
      const sampleY = Math.max(0, Math.min(pixels.height - 1, Math.round(centerY + offsetY)));
      const index = (sampleY * pixels.width + sampleX) * 4;
      context.fillStyle = `rgb(${pixels.data[index]} ${pixels.data[index + 1]} ${pixels.data[index + 2]})`;
      context.globalAlpha = Math.min(1, (RADIUS - distance) / 18);
      context.fillRect(x, y, BLOCK_SIZE, BLOCK_SIZE);
    }
  }
  context.restore();
}

export default function MosaicTrail() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sourceRef = useRef<HTMLCanvasElement | null>(null);
  const pixelsRef = useRef<ImageData | null>(null);
  const pointerRef = useRef<{ x: number; y: number } | null>(null);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const source = document.createElement("canvas");
    sourceRef.current = source;

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      pixelsRef.current = drawMosaicScene(source, rect.width, rect.height);
      canvas.width = source.width;
      canvas.height = source.height;
      const context = canvas.getContext("2d");
      if (!context) return;
      if (pointerRef.current && pixelsRef.current) {
        drawMosaic(canvas, source, pixelsRef.current, pointerRef.current.x, pointerRef.current.y);
      } else {
        context.drawImage(source, 0, 0);
      }
    };

    const observer = new ResizeObserver(resize);
    observer.observe(stage);
    resize();
    return () => {
      observer.disconnect();
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    };
  }, []);

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    pointerRef.current = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    if (frameRef.current !== null) return;

    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = null;
      const pointer = pointerRef.current;
      const canvas = canvasRef.current;
      const source = sourceRef.current;
      const pixels = pixelsRef.current;
      if (pointer && canvas && source && pixels) {
        drawMosaic(canvas, source, pixels, pointer.x, pointer.y);
      }
    });
  }

  function handlePointerLeave() {
    pointerRef.current = null;
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    frameRef.current = null;
    const canvas = canvasRef.current;
    const source = sourceRef.current;
    const context = canvas?.getContext("2d");
    if (canvas && source && context) {
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.drawImage(source, 0, 0);
    }
  }

  return (
    <div
      ref={stageRef}
      className={styles.stage}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      role="img"
      aria-label="カーソル周辺だけがモザイク状に崩れる背景"
    >
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
    </div>
  );
}
