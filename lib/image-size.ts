import fs from "node:fs";
import path from "node:path";

export interface ImageSize {
  height: number;
  width: number;
}

function readSize(file: Buffer): ImageSize | undefined {
  if (file.toString("latin1", 1, 4) === "PNG") {
    return { height: file.readUInt32BE(20), width: file.readUInt32BE(16) };
  }
  const svg = file.toString("utf8").match(/<svg\b[^>]*>/)?.[0];
  const viewBox = svg?.match(/\sviewBox="[\d.-]+ [\d.-]+ ([\d.]+) ([\d.]+)"/);
  return viewBox ? { height: Number(viewBox[2]), width: Number(viewBox[1]) } : undefined;
}

/**
 * Reads the size of an image in `public/`. The page reserves that space, so an
 * image that loads late can't push the heading a link opened out of view.
 */
export function readImageSize(src: string): ImageSize {
  const size = readSize(fs.readFileSync(path.join(process.cwd(), "public", src)));
  if (!size) throw new Error(`Can't read the size of ${src}: use a PNG, or an SVG with a viewBox`);
  return size;
}

/** The version of an image drawn for phones: `diagram-phone.svg` next to `diagram.svg`. */
export function findPhoneImage(src: string): (ImageSize & { src: string }) | undefined {
  const phoneSrc = src.replace(/(\.\w+)$/, "-phone$1");
  return fs.existsSync(path.join(process.cwd(), "public", phoneSrc))
    ? { ...readImageSize(phoneSrc), src: phoneSrc }
    : undefined;
}
