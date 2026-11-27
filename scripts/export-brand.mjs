import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const base = new URL("../public/brand/", import.meta.url);
const source = await readFile(new URL("icon.svg", base), "utf8");
const path = source.match(/<path [^>]+\/>/)[0];
const mark = (color) => path.replace("#176642", color);
const svg = (width, height, content) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${content}</svg>`;
const text = (x, y, size, color, content, weight = 700) =>
  `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${size}" font-weight="${weight}" fill="${color}">${content}</text>`;
const wordmark = (word, accent) =>
  `<tspan fill="${accent}">Open</tspan><tspan fill="${word}">Doers</tspan>`;
const lockup = (ink, green, background) =>
  svg(
    680,
    144,
    `<rect width="680" height="144" fill="${background}"/><g transform="translate(14 15)">${mark(green)}</g>${text(190, 79, 68, ink, wordmark(ink, green))}${text(194, 116, 25, ink, "Making AI work for everyone.", 400)}`,
  );
const favicon = svg(
  64,
  64,
  `<g transform="translate(2 11) scale(.375)">${mark("#176642")}</g>`,
);
const assets = {
  icon: [source, 1600],
  avatar: [await readFile(new URL("avatar.svg", base), "utf8"), 2048],
  favicon: [favicon, 64],
  "favicon-large": [favicon, 256],
  wordmark: [
    svg(425, 92, text(3, 72, 82, "#182622", wordmark("#182622", "#176642"))),
    3400,
  ],
  horizontal: [lockup("#182622", "#176642", "#f7f8f4"), 3400],
  "horizontal-dark": [lockup("#f7f8f4", "#acd6b9", "#182622"), 3400],
  "horizontal-mono": [lockup("#182622", "#182622", "none"), 3400],
  social: [
    svg(
      1200,
      630,
      `<rect width="1200" height="630" fill="#e3efe9"/><path d="M800 0v630M0 500h1200" stroke="#a5bcaa"/><circle cx="935" cy="270" r="177" fill="#f7f8f4" stroke="#176642"/><g transform="translate(824 191) scale(1.4)">${mark("#176642")}</g>${text(66, 208, 82, "#182622", wordmark("#182622", "#176642"))}${text(71, 302, 54, "#182622", "Making AI work")}${text(71, 369, 54, "#176642", "for everyone.")}${text(72, 555, 25, "#182622", "weopendoers.org", 500)}`,
    ),
    2400,
  ],
};

for (const [name, [markup, width]] of Object.entries(assets)) {
  if (!["icon", "avatar", "favicon-large"].includes(name))
    await writeFile(new URL(`${name}.svg`, base), markup);
  const designWidth = Number(markup.match(/viewBox="0 0 (\d+)/)[1]);
  await sharp(Buffer.from(markup), {
    density: Math.max(72, Math.ceil((72 * width) / designWidth)),
  })
    .resize({ width })
    .png()
    .toFile(fileURLToPath(new URL(`${name}.png`, base)));
}
