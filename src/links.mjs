export const siteOrigin = "https://weopendoers.org";

/** @param {string} href */
export function externalLinkAttributes(href) {
  const url = URL.parse(href, siteOrigin);
  if (
    url &&
    (url.protocol === "https:" || url.protocol === "http:") &&
    url.origin !== siteOrigin
  ) {
    return { target: "_blank", rel: "noopener noreferrer" };
  }
  return {};
}

export const externalMarkdownLinks = {
  name: "opendoers-external-links",
  element: {
    filter: ["a"],
    visit(node, context) {
      const href = node.properties?.href;
      if (typeof href !== "string") return;
      const { target, rel } = externalLinkAttributes(href);
      if (target && rel) {
        context.setProperty(node, "target", target);
        context.setProperty(node, "rel", rel);
      }
    },
  },
};
