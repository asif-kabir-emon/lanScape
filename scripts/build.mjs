import { execFile } from "node:child_process";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { INLINE_CSS_SOURCE } from "../src/client/styles.js";

const execFileAsync = promisify(execFile);
const rootDir = dirname(fileURLToPath(new URL("../package.json", import.meta.url)));
const buildDir = join(rootDir, ".build");
const inputCss = join(buildDir, "tailwind-input.css");
const outputCss = join(buildDir, "tailwind-output.css");
const generatedStyles = join(rootDir, "src/client/generatedStyles.js");

await mkdir(buildDir, { recursive: true });
await writeFile(inputCss, INLINE_CSS_SOURCE);
await execFileAsync(
  join(rootDir, "node_modules/.bin/tailwindcss"),
  ["-i", inputCss, "-o", outputCss, "--minify"],
  { cwd: rootDir, maxBuffer: 10 * 1024 * 1024 }
);

const compiledCss = (await readFile(outputCss, "utf8")).replace(
  /-webkit-backdrop-filter:([^;}]+)/g,
  "-webkit-backdrop-filter:$1;backdrop-filter:$1"
);
await writeFile(generatedStyles, `export const INLINE_STYLES = ${JSON.stringify(compiledCss)};\n`);

await execFileAsync(
  join(rootDir, "node_modules/.bin/esbuild"),
  ["src/client/App.jsx", "--bundle", "--format=esm", "--jsx=automatic", "--outfile=public/app.js"],
  { cwd: rootDir, maxBuffer: 10 * 1024 * 1024 }
);

await rm(buildDir, { recursive: true, force: true });
await rm(join(rootDir, "public/styles.css"), { force: true });
