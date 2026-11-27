import sharp from "sharp";
import { campaign, campaignAssets } from "./campaign";
import { shareImageSize } from "./social";
import { escapeXml } from "./xml";

type Asset = "social" | (typeof campaignAssets)[number]["id"];
const { ink, green, paper, pale, gold } = campaign.colors;
const motif = sharp(`public${campaign.motif}`, { density: 240 })
  .resize(1200)
  .png()
  .toBuffer();

export async function renderCampaignArt(asset: Asset) {
  const size =
    asset === "social"
      ? shareImageSize
      : campaignAssets.find(({ id }) => id === asset)!;
  const { width, height } = size;
  const embedded = (await motif).toString("base64");
  const art = (x: number, y: number, side: number) =>
    `<image x="${x}" y="${y}" width="${side}" height="${side}" href="data:image/png;base64,${embedded}"/>`;
  const text = (
    x: number,
    y: number,
    fontSize: number,
    fill: string,
    value: string,
    weight = 700,
    anchor = "start",
  ) =>
    `<text x="${x}" y="${y}" font-size="${fontSize}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${escapeXml(value)}</text>`;
  const label = "AN OPENDOERS INITIATIVE";
  let viewBox;
  let content;

  switch (asset) {
    case "poster":
      viewBox = "0 0 850 1100";
      content = `
        <rect width="850" height="1100" fill="${ink}"/>
        <rect x="35" y="35" width="780" height="1030" fill="none" stroke="${pale}" stroke-opacity=".55"/>
        ${text(75, 118, 23, gold, label)}
        ${text(75, 234, 80, paper, "The Year of")}
        ${text(75, 330, 95, pale, "Everyday AI")}
        ${art(235, 357, 380)}
        ${text(425, 800, 26, paper, campaign.tagline, 500, "middle")}
        ${text(425, 902, 41, pale, "What’s your AI resolution?", 700, "middle")}
        ${text(425, 981, 30, gold, campaign.url, 500, "middle")}`;
      break;
    case "linkedin":
      viewBox = "0 0 1512 256";
      content = `
        <rect width="1512" height="256" fill="${ink}"/>
        <path d="M0 233h1512M0 22h1512" stroke="${pale}" stroke-opacity=".4"/>
        ${text(290, 77, 21, gold, "OPENDOERS · 2027")}
        ${text(287, 143, 57, paper, campaign.title)}
        ${text(290, 191, 29, pale, campaign.url, 500)}
        ${art(1116, 6, 244)}`;
      break;
    case "sticker":
      viewBox = "0 0 600 600";
      content = `
        <circle cx="300" cy="300" r="286" fill="${paper}" stroke="${green}" stroke-width="3"/>
        <circle cx="300" cy="300" r="269" fill="${ink}"/>
        ${text(300, 106, 23, gold, "OPENDOERS · 2027", 700, "middle")}
        ${art(177, 116, 246)}
        ${text(300, 404, 38, paper, "The Year of", 700, "middle")}
        ${text(300, 456, 53, pale, "Everyday AI", 700, "middle")}
        ${text(300, 500, 22, paper, campaign.url, 500, "middle")}`;
      break;
    case "social":
      viewBox = "0 0 1200 630";
      content = `
        <rect width="1200" height="630" fill="${ink}"/>
        <path d="M0 520h1200M784 0v520" stroke="${pale}" stroke-opacity=".4"/>
        ${text(66, 101, 25, gold, label)}
        ${text(64, 220, 82, paper, "The Year of")}
        ${text(60, 327, 106, pale, "Everyday AI")}
        ${text(67, 413, 26, paper, campaign.tagline, 500)}
        ${art(815, 91, 350)}
        ${text(68, 580, 26, paper, campaign.url, 500)}
        ${text(1133, 580, 26, gold, "2027", 700, "end")}`;
      break;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${viewBox}"><g font-family="sans-serif">${content}</g></svg>`;
  const image = sharp(new TextEncoder().encode(svg)).png();
  if (asset === "poster") image.withDensity(300);
  return new Response(Uint8Array.from(await image.toBuffer()), {
    headers: { "content-type": "image/png" },
  });
}
