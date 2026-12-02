import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1_048_576;
const MAX_DIMENSION = 1024;

const here = dirname(fileURLToPath(import.meta.url));
const sourcePath = join(here, "entry.png");
const bytes = readFileSync(sourcePath);

if (bytes.length > MAX_BYTES) {
  throw new Error(
    `entry.png is ${bytes.length} bytes, over the ${MAX_BYTES} byte limit`
  );
}

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const JPEG_SOI = Buffer.from([0xff, 0xd8, 0xff]);

let width: number;
let height: number;

if (bytes.subarray(0, 8).equals(PNG_SIGNATURE)) {
  // PNG: width and height live in the IHDR chunk, bytes 16-23, big-endian.
  width = bytes.readUInt32BE(16);
  height = bytes.readUInt32BE(20);
} else if (bytes.subarray(0, 3).equals(JPEG_SOI)) {
  throw new Error(
    "entry.png is a JPEG; please supply a PNG image instead (JPEG dimensions are not read by this script)"
  );
} else {
  throw new Error("entry.png is neither a PNG nor a JPEG image");
}

if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
  throw new Error(
    `entry.png is ${width}x${height}, over the ${MAX_DIMENSION}x${MAX_DIMENSION} limit`
  );
}

const outputDir = process.env.OUTPUT_DIR ?? "/output";
const outputPath = join(outputDir, "entry.png");
mkdirSync(outputDir, { recursive: true });
writeFileSync(outputPath, bytes);

console.log(`Wrote ${outputPath}: ${bytes.length} bytes, ${width}x${height}`);
