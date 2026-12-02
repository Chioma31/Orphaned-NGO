import sharp from "sharp";

/** The single placeholder image used everywhere until real photos are uploaded. */
export function placeholderPng(): Promise<Buffer> {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000">
  <rect width="100%" height="100%" fill="#A8C5C9"/>
</svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}
