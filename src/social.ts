export const shareImageFor = (url: string) =>
  `/share/${url.split("/").filter(Boolean).join("--") || "home"}.png`;
