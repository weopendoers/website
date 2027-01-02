import type { APIRoute } from "astro";
import sharp from "sharp";
import {
  nutritionPath,
  speakingPath,
  lookleafPath,
  lookleafArtwork,
} from "../../everyday";
import { publicPages } from "../../editorial";
import { shareImageFor, shareImageSize } from "../../social";
import { site } from "../../site";
import { escapeXml } from "../../xml";

export const getStaticPaths = async () =>
  (await publicPages())
    .filter(({ shareImage }) => shareImage !== false)
    .map(({ url, title, section }) => ({
      params: {
        card: shareImageFor(url).slice("/share/".length, -".png".length),
      },
      props: { url, title, section },
    }));

export const GET: APIRoute = async ({ props }) => {
  if (props.url === speakingPath || props.url === lookleafPath) {
    const card = await sharp(
      props.url === lookleafPath
        ? "public" + lookleafArtwork
        : "public/media/speakrally/cover.svg",
    )
      .resize(shareImageSize)
      .png()
      .toBuffer();
    return new Response(Uint8Array.from(card), {
      headers: { "content-type": "image/png" },
    });
  }
  if (props.url === nutritionPath) {
    const artwork = async (file: string, width: number) =>
      sharp("public/media/menumoir/" + file, { density: 216 })
        .resize(width)
        .png()
        .toBuffer();
    const base = new TextEncoder()
      .encode(`<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1260">
      <rect width="2400" height="1260" fill="#f7f8f4"/>
      <text x="126" y="758" font-family="Georgia,serif" font-size="53" fill="#245a40">
        <tspan>A lifetime of meals,</tspan><tspan x="126" dy="72">one day at a time.</tspan>
      </text>
      <text x="126" y="1138" font-family="sans-serif" font-size="39" fill="#176642">menumoir.weopendoers.org</text>
    </svg>`);
    const card = await sharp(base)
      .composite([
        {
          input: await sharp("public/brand/horizontal.svg", { density: 144 })
            .resize(426)
            .png()
            .toBuffer(),
          left: 114,
          top: 92,
        },
        {
          input: await artwork("menumoir-header.svg", 688),
          left: 126,
          top: 462,
        },
        { input: await artwork("poster.webp", 1520), left: 880, top: 203 },
      ])
      .png()
      .toBuffer();
    return new Response(Uint8Array.from(card), {
      headers: { "content-type": "image/png" },
    });
  }
  const title = String(props.title);
  const section = String(props.section);
  const lines: string[] = [];
  for (const word of title.split(/\s+/)) {
    const last = lines.at(-1);
    if (last && last.length + word.length < 29) {
      lines[lines.length - 1] = `${last} ${word}`;
    } else {
      lines.push(word);
    }
  }
  const display = lines.slice(0, 4);
  if (lines.length > display.length) display[3] += "…";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${shareImageSize.width}" height="${shareImageSize.height}" viewBox="0 0 1200 630">
    <rect width="1200" height="630" fill="#173d29"/>
    <path d="M875 0v630M0 516h1200" stroke="#759c82" opacity=".65"/>
    <circle cx="1033" cy="230" r="125" stroke="#bcd6a8" stroke-width="2" fill="none" stroke-dasharray="6 9"/>
    <path d="M904 369 Q1085 396 1148 325 M1130 325 l18 0 -6 17" stroke="#f5ce93" stroke-width="3" fill="none"/>
    <image x="963" y="159" width="140" height="140" href="data:image/png;base64,${(await sharp("public/brand/avatar.svg", { density: 144 }).resize(280).png().toBuffer()).toString("base64")}"/>
    <g font-family="sans-serif">
      <text x="68" y="98" font-size="37" fill="#fff" font-weight="700">${escapeXml(site.name)}</text>
      <text x="70" y="173" font-size="23" fill="#bcd6a8" letter-spacing="3">${escapeXml(section.toUpperCase())}</text>
      ${display.map((line, i) => `<text x="66" y="${253 + i * 66}" font-size="60" font-weight="700" fill="#f7f8f4">${escapeXml(line)}</text>`).join("")}
      <text x="70" y="573" font-size="24" fill="#f7f8f4">weopendoers.org</text>
      <text x="920" y="573" font-size="20" fill="#bcd6a8">Learn. Do. Share.</text>
    </g>
  </svg>`;
  const image = await sharp(new TextEncoder().encode(svg)).png().toBuffer();
  return new Response(Uint8Array.from(image), {
    headers: { "content-type": "image/png" },
  });
};
