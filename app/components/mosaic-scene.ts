export function drawMosaicScene(canvas: HTMLCanvasElement, width: number, height: number) {
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const context = canvas.getContext("2d");
  if (!context) return null;

  const w = canvas.width;
  const h = canvas.height;
  const background = context.createLinearGradient(0, 0, w, h);
  background.addColorStop(0, "#173c55");
  background.addColorStop(0.6, "#28385f");
  background.addColorStop(1, "#603d70");
  context.fillStyle = background;
  context.fillRect(0, 0, w, h);

  context.fillStyle = "#ffbb78";
  context.beginPath();
  context.arc(w * 0.76, h * 0.35, Math.min(w, h) * 0.24, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#59d4c4";
  context.beginPath();
  context.moveTo(0, h * 0.7);
  context.bezierCurveTo(w * 0.25, h * 0.42, w * 0.58, h * 0.93, w, h * 0.58);
  context.lineTo(w, h);
  context.lineTo(0, h);
  context.fill();

  context.fillStyle = "#f27e8f";
  context.beginPath();
  context.moveTo(0, h * 0.87);
  context.bezierCurveTo(w * 0.35, h * 0.67, w * 0.6, h * 1.08, w, h * 0.82);
  context.lineTo(w, h);
  context.lineTo(0, h);
  context.fill();

  context.fillStyle = "#ffffff";
  context.font = `800 ${Math.min(78, w / 6)}px Arial, sans-serif`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText("MOSAIC", w / 2, h * 0.51);

  return context.getImageData(0, 0, w, h);
}
