export const shareImageSize = { width: 2400, height: 1260 } as const;

export const shareImageFor = (url: string) =>
  `/share/${url.split("/").filter(Boolean).join("--") || "home"}.png`;
