import { readFile, writeFile } from "node:fs/promises";
import { parse, TEXT_NODE } from "ultrahtml";
import { querySelector } from "ultrahtml/selector";

function visibleText(node) {
  if (node.type === TEXT_NODE) return node.value;
  if (
    !node.children ||
    ["script", "style", "template", "svg", "dialog"].includes(node.name) ||
    "hidden" in node.attributes ||
    node.attributes["aria-hidden"] === "true"
  )
    return "";
  return node.children.map(visibleText).join(" ");
}

// Only read pages selected by publicPages, never drafts or files under public/.
export async function indexPages({ dir }) {
  const path = new URL("search-index.json", dir);
  const entries = JSON.parse(await readFile(path, "utf8"));
  for (const item of entries) {
    const page = new URL("." + item.url + "index.html", dir);
    const html = await readFile(page, "utf8");
    const main = querySelector(parse(html), "main");
    if (!main) throw new Error("Missing main content in " + item.url);
    const body = visibleText(main)
      .replaceAll("&amp;", "&")
      .replace(/\s+/g, " ")
      .trim();
    item.text += " " + body;
  }
  await writeFile(path, JSON.stringify(entries));
}
