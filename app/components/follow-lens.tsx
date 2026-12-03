"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import styles from "./follow-lens.module.css";

const LENS_RADIUS = 70;
const GRID_SIZE = 32;
type LensVariant = "glass" | "rgb";

function drawTestPattern(canvas: HTMLCanvasElement, width: number, height: number) {
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const context = canvas.getContext("2d");
  if (!context) return null;

  const w = canvas.width;
  const h = canvas.height;
  context.fillStyle = "#f7f7f4";
  context.fillRect(0, 0, w, h);
  context.fillStyle = "#171a20";
  context.font = "700 15px Arial, sans-serif";
  context.fillText("COLOR SHIFT TEST", 22, 35);
  context.fillRect(22, 49, w - 44, 2);

  // 太い文字や細い縦線は、RGB チャンネルの位置ずれを見分けやすい。
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = `900 ${Math.min(116, w / 3.3)}px Arial, sans-serif`;
  context.fillText("RGB", w / 2, h / 2);
  for (let x = 22; x < w - 22; x += 22) {
    context.fillRect(x, h - 88, 8, 54);
  }
  context.fillRect(22, h - 21, w - 44, 2);
  return context.getImageData(0, 0, w, h);
}

function drawRgbRefraction(
  canvas: HTMLCanvasElement,
  source: ImageData,
  centerX: number,
  centerY: number,
) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const size = LENS_RADIUS * 2;
  if (canvas.width !== size || canvas.height !== size) {
    canvas.width = size;
    canvas.height = size;
  }

  const output = context.createImageData(size, size);
  const pixels = source.data;
  const maxX = source.width - 1;
  const maxY = source.height - 1;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - LENS_RADIUS;
      const dy = y - LENS_RADIUS;
      const radius = Math.hypot(dx, dy) / LENS_RADIUS;
      if (radius >= 1) continue;

      const falloff = 1 - radius * radius;
      const magnification = 1 + 0.46 * falloff;
      const sourceX = centerX + dx / magnification;
      const sourceY = centerY + dy / magnification;
      const row = Math.max(0, Math.min(maxY, Math.round(sourceY)));
      const redX = Math.max(0, Math.min(maxX, Math.round(sourceX - 5 * falloff)));
      const greenX = Math.max(0, Math.min(maxX, Math.round(sourceX)));
      const blueX = Math.max(0, Math.min(maxX, Math.round(sourceX + 5 * falloff)));
      const target = (y * size + x) * 4;

      output.data[target] = pixels[(row * source.width + redX) * 4];
      output.data[target + 1] = pixels[(row * source.width + greenX) * 4 + 1];
      output.data[target + 2] = pixels[(row * source.width + blueX) * 4 + 2];
      output.data[target + 3] = Math.round(242 * Math.min(1, (1 - radius) * 14));
    }
  }
  context.putImageData(output, 0, 0);
}

function drawDistortedGrid(
  canvas: HTMLCanvasElement,
  centerX: number,
  centerY: number,
  variant: LensVariant,
) {
  const context = canvas.getContext("2d");
  if (!context) return;

  const pixelRatio = window.devicePixelRatio || 1;
  const canvasSize = LENS_RADIUS * 2;
  const pixelSize = Math.round(canvasSize * pixelRatio);
  if (canvas.width !== pixelSize || canvas.height !== pixelSize) {
    canvas.width = pixelSize;
    canvas.height = pixelSize;
  }
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  context.clearRect(0, 0, canvasSize, canvasSize);
  context.lineWidth = 1.3;

  function warpedPoint(
    worldX: number,
    worldY: number,
    strength: number,
    shiftX: number,
    shiftY: number,
  ) {
    const dx = worldX - centerX;
    const dy = worldY - centerY;
    const radius = Math.hypot(dx, dy) / LENS_RADIUS;
    // 中央ほど拡大し、外周では倍率を 1 に戻して外側のグリッドとつなぐ。
    const falloff = Math.max(0, 1 - radius * radius);
    const magnification = 1 + strength * falloff;
    return {
      x: LENS_RADIUS + dx * magnification + shiftX * falloff,
      y: LENS_RADIUS + dy * magnification + shiftY * falloff,
    };
  }

  function drawLine(
    fixed: number,
    vertical: boolean,
    strength: number,
    shiftX: number,
    shiftY: number,
  ) {
    const center = vertical ? centerY : centerX;
    for (let offset = -LENS_RADIUS - 4; offset <= LENS_RADIUS + 4; offset += 3) {
      const point = vertical
        ? warpedPoint(fixed, center + offset, strength, shiftX, shiftY)
        : warpedPoint(center + offset, fixed, strength, shiftX, shiftY);
      if (offset === -LENS_RADIUS - 4) context!.moveTo(point.x, point.y);
      else context!.lineTo(point.x, point.y);
    }
  }

  const channels = variant === "rgb"
    ? [
        { color: "rgba(244, 54, 91, 0.78)", strength: 0.4, x: -3, y: -1 },
        { color: "rgba(45, 180, 113, 0.78)", strength: 0.46, x: 0, y: 0 },
        { color: "rgba(45, 106, 244, 0.78)", strength: 0.52, x: 3, y: 1 },
      ]
    : [{ color: "rgba(76, 126, 148, 0.9)", strength: 0.46, x: 0, y: 0 }];

  context.globalCompositeOperation = variant === "rgb" ? "screen" : "source-over";
  for (const channel of channels) {
    context.strokeStyle = channel.color;
    context.beginPath();
    for (
      let x = Math.floor((centerX - LENS_RADIUS) / GRID_SIZE) * GRID_SIZE;
      x <= centerX + LENS_RADIUS;
      x += GRID_SIZE
    ) {
      drawLine(x, true, channel.strength, channel.x, channel.y);
    }
    for (
      let y = Math.floor((centerY - LENS_RADIUS) / GRID_SIZE) * GRID_SIZE;
      y <= centerY + LENS_RADIUS;
      y += GRID_SIZE
    ) {
      drawLine(y, false, channel.strength, channel.x, channel.y);
    }
    context.stroke();
  }
  context.globalCompositeOperation = "source-over";
}

function placeLens(
  lens: HTMLDivElement,
  canvas: HTMLCanvasElement,
  x: number,
  y: number,
  variant: LensVariant,
  source?: ImageData | null,
) {
  lens.style.left = `${x}px`;
  lens.style.top = `${y}px`;
  if (variant === "rgb" && source) drawRgbRefraction(canvas, source, x, y);
  else drawDistortedGrid(canvas, x, y, variant);
}

export default function FollowLens({ variant = "glass" }: { variant?: LensVariant }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const patternRef = useRef<HTMLCanvasElement>(null);
  const patternPixelsRef = useRef<ImageData | null>(null);
  const followingRef = useRef(false);

  useEffect(() => {
    const stage = stageRef.current;
    const lens = lensRef.current;
    const canvas = canvasRef.current;
    if (!stage || !lens || !canvas) return;

    const refresh = () => {
      const rect = stage.getBoundingClientRect();
      if (variant === "rgb" && patternRef.current) {
        patternPixelsRef.current = drawTestPattern(patternRef.current, rect.width, rect.height);
      }
      if (followingRef.current) return;
      placeLens(lens, canvas, rect.width / 2, rect.height / 2, variant, patternPixelsRef.current);
    };

    const observer = new ResizeObserver(refresh);
    observer.observe(stage);
    refresh();
    return () => observer.disconnect();
  }, [variant]);

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const lens = lensRef.current;
    const canvas = canvasRef.current;
    if (!lens || !canvas) return;

    followingRef.current = true;
    const rect = event.currentTarget.getBoundingClientRect();
    const edgeX = Math.min(LENS_RADIUS, rect.width / 2);
    const edgeY = Math.min(LENS_RADIUS, rect.height / 2);
    const x = Math.max(edgeX, Math.min(rect.width - edgeX, event.clientX - rect.left));
    const y = Math.max(edgeY, Math.min(rect.height - edgeY, event.clientY - rect.top));
    placeLens(lens, canvas, x, y, variant, patternPixelsRef.current);
  }

  function handlePointerLeave() {
    followingRef.current = false;
    const stage = stageRef.current;
    const lens = lensRef.current;
    const canvas = canvasRef.current;
    if (!stage || !lens || !canvas) return;
    const rect = stage.getBoundingClientRect();
    placeLens(lens, canvas, rect.width / 2, rect.height / 2, variant, patternPixelsRef.current);
  }

  return (
    <div
      ref={stageRef}
      className={`${styles.stage} ${variant === "rgb" ? styles.stageRgb : ""}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      role="img"
      aria-label={variant === "rgb"
        ? "高コントラストのテストパターンを色ずれさせるRGBレンズ"
        : "グリッドの上をカーソルに追従する透明なレンズ"}
    >
      {variant === "rgb" && <canvas ref={patternRef} className={styles.testPattern} aria-hidden="true" />}
      <div
        ref={lensRef}
        className={`${styles.lens} ${variant === "rgb" ? styles.lensRgb : ""}`}
        aria-hidden="true"
      >
        <canvas ref={canvasRef} className={styles.distortedGrid} />
      </div>
    </div>
  );
}
