import type { LiftFrame } from "./lift-motion";

const { sin, cos, hypot, exp, min, max } = Math;
const clamp = (x: number) => min(1, max(0, x));
const smooth = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const bell = (x: number) => exp(-x * x);

function surface(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext("2d");
}

// Prepaint the cylinder ends and sides so only their position, height and
// choice of finish change during a wave.
function paintFinishes(ctx: CanvasRenderingContext2D) {
  const palette = [
    "04503b",
    "0c7350",
    "319869",
    "98cf82",
    "f5c45d",
    "ffecaa",
  ].map((hex) => [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)));
  const mix = (a: number[], b: number[], t: number) =>
    a.map((n, i) => Math.round(n + (b[i] - n) * t));
  const cream = [255, 251, 224],
    pine = [2, 29, 25];
  for (let i = 0; i < 64; i++) {
    const f = (i * 4.999) / 63,
      j = Math.floor(f);
    const base = mix(palette[j], palette[j + 1], f - j);
    const tint = (k: number) =>
      "rgb(" + mix(base, k > 0 ? cream : pine, Math.abs(k)).join(",") + ")";
    const x = i * 28;
    const side = ctx.createLinearGradient(x + 2, 0, x + 26, 0);
    for (const [at, k] of [
      [0, -0.2],
      [0.12, 0.31],
      [0.23, 0.143],
      [0.36, 0.02],
      [0.53, -0.25],
      [0.8, -0.69],
      [0.94, -0.83],
      [1, -0.36],
    ])
      side.addColorStop(at, tint(k));
    ctx.fillStyle = side;
    ctx.fillRect(x + 2, 16, 24, 32);
    ctx.beginPath();
    ctx.arc(x + 14, 16, 12, 0, Math.PI);
    ctx.fill();
    const cap = ctx.createRadialGradient(x + 9, 59, 1, x + 15, 65, 17);
    cap.addColorStop(0, tint(0.24));
    cap.addColorStop(0.5, tint(0));
    cap.addColorStop(1, tint(-0.26));
    ctx.fillStyle = cap;
    ctx.beginPath();
    ctx.arc(x + 14, 65, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 1.25;
    ctx.strokeStyle = "#fffbe09c";
    ctx.beginPath();
    ctx.arc(x + 14, 65, 11.5, Math.PI, 1.82 * Math.PI);
    ctx.stroke();
  }
}

export function createRenderer(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d"),
    sheet = surface(28 * 64, 80),
    shadow = surface(64, 64);
  if (!ctx || !sheet || !shadow) return;
  paintFinishes(sheet);
  const shade = shadow.createRadialGradient(32, 32, 1, 32, 32, 32);
  shade.addColorStop(0, "#061e18a1");
  shade.addColorStop(0.55, "#061e1833");
  shade.addColorStop(1, "#092d2000");
  shadow.fillStyle = shade;
  shadow.fillRect(0, 0, 64, 64);

  const pins = canvas.dataset.rows!.split(" ").flatMap((row, j) =>
    [...row].flatMap((bit, i) => {
      if (bit === "0") return [];
      const x = i - 36 + (j % 2) * 0.5,
        y = (j - 28) * 0.866,
        phase = (x + 36) / 72;
      const seed = sin(x * 108.2 + y * 1071.8) * 0.5 + 0.5;
      const leaf =
        (y > -8 && y < 16 && hypot(x, y * 0.72) < 16.5) ||
        (y >= 13 && Math.abs(x) < 2);
      const baseHeight = 4.3 + 0.19 * seed + (leaf ? 0.42 : 0);
      const baseTone = 0.3 + 0.066 * seed - 0.005 * y + (leaf ? 0.085 : 0);
      return [{ x, y, phase, seed, baseHeight, baseTone, X: 0, Y: 0 }];
    }),
  );

  const unit = 6.84;
  return ({ angle, intro, signal, pointer, hits }: LiftFrame) => {
    const sunX = 25 * sin(angle + 0.9),
      sunY = 15 * sin(2 * angle + 1.1);
    const tilt = 0.82 + 0.022 * cos(angle) + 0.09 * (pointer.y - 0.5);
    const skew = 0.018 + 0.024 * sin(angle) + 0.11 * (pointer.x - 0.5);
    const px = (u: number) => ((u - 0.5) * 560) / unit,
      py = (v: number) => (v * 410 - 209) / unit;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.scale(canvas.width / 560, canvas.height / 410);
    ctx.translate(280, 209);
    ctx.scale(unit, unit);
    for (const pin of pins) {
      const X = (pin.X = pin.x + skew * pin.y),
        Y = (pin.Y = pin.y * tilt - pin.x * skew + 2.6);
      ctx.globalAlpha = 0.14;
      ctx.drawImage(shadow.canvas, X - 1.26, Y - 1.22, 4.5, 4.25);
      ctx.globalAlpha = 0.28;
      ctx.drawImage(shadow.canvas, X - 1.09, Y - 0.84, 2.62, 2.35);
    }
    ctx.globalAlpha = 1;
    for (const { x, y, X, Y, phase, seed, baseHeight, baseTone } of pins) {
      const swell = sin(
        x * 0.145 + y * 0.22 - angle * 2 + 0.65 * cos(0.16 * y + angle),
      );
      const ripple = cos(x * 0.31 - y * 0.19 + angle);
      const light = bell(hypot(x - sunX, y - sunY) / 6.4) * 0.53;
      const height = baseHeight + 0.68 * swell + 0.39 * ripple + light * 2.2;
      const tone = baseTone + 0.116 * swell + 0.046 * ripple;
      const local = signal - 0.14 - 0.96 * phase;
      const sweep = bell(local / 0.17);
      const up =
        smooth((local + 0.15) / 0.26) * (1 - smooth((signal - 1.35) / 0.9));
      const growth = smooth((intro - 0.53 * phase - 0.09 * seed) / 0.56);
      const distance = (point: { x: number; y: number }) =>
        hypot(X - px(point.x), Y - 3 - py(point.y));
      let lift =
        pointer.strength && bell(distance(pointer) / 6.5) * pointer.strength;
      for (const hit of hits)
        lift +=
          bell((distance(hit) - hit.age * 31) / 4.2) * exp(-1.06 * hit.age);
      const h =
        0.24 + growth * (height + min(6, 4.4 * lift + 3.5 * sweep + up * 1.2));
      const intensity = clamp(
        tone * (1 - 0.19 * up) +
          light * 0.75 +
          0.16 * up +
          sweep * 0.69 +
          lift * 0.62,
      );
      const offset = Math.round(63 * intensity) * 28,
        width = 1.15,
        cap = width * tilt;
      ctx.drawImage(
        sheet.canvas,
        offset,
        15,
        28,
        14,
        X - width / 2,
        Y - 0.035,
        width,
        cap * 0.5,
      );
      ctx.drawImage(
        sheet.canvas,
        offset,
        22,
        28,
        22,
        X - width / 2,
        Y - h + 0.07,
        width,
        h - 0.02,
      );
      ctx.drawImage(
        sheet.canvas,
        offset,
        50,
        28,
        30,
        X - width * 0.55,
        Y - h - cap * 0.55,
        width * 1.1,
        cap * 1.1,
      );
    }
    ctx.restore();
  };
}
