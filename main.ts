import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const scriptDir = dirname(fileURLToPath(import.meta.url));
const candidates = [join(scriptDir, "entry.png"), join(process.cwd(), "entry.png")];
const source = candidates.find((p) => existsSync(p));
if (!source) {
  throw new Error(
    `entry.png not found in any of: ${candidates.join(", ")}`,
  );
}

const bytes = readFileSync(source);
if (bytes.length < PNG_MAGIC.length || !bytes.subarray(0, 8).equals(PNG_MAGIC)) {
  throw new Error("entry.png does not start with the PNG magic bytes");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const target = join(outDir, "entry.png");
copyFileSync(source, target);
console.log(`wrote ${target} (${bytes.length} bytes)`);
