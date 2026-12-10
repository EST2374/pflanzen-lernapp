/*
 * Test-Lader für `node --test` – ohne zusätzliche Abhängigkeiten:
 * - übersetzt .ts/.tsx aus src/ mit dem vorhandenen TypeScript-Compiler,
 * - löst Importe ohne Dateiendung auf (wie Vite),
 * - stellt `virtual:pflanzen-bilder`, `virtual:bildnachweise` und `import.meta.env` bereit.
 */
import { registerHooks } from "node:module";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const PUBLIC = join(ROOT, "public");
const IMG_RE = /\.(jpe?g|png|webp|gif)$/i;
const VIRTUAL = "virtual:pflanzen-bilder";

function listImages(dir) {
  let out = [];
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out = out.concat(listImages(full));
    else if (IMG_RE.test(name)) out.push("/" + relative(PUBLIC, full).split(sep).join("/"));
  }
  return out;
}

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === VIRTUAL) return { url: "virtual:pflanzen-bilder", shortCircuit: true };
    if (specifier === "virtual:bildnachweise") return { url: "virtual:bildnachweise", shortCircuit: true };
    if ((specifier.startsWith("./") || specifier.startsWith("../")) && context.parentURL?.startsWith("file:")) {
      const base = fileURLToPath(new URL(specifier, context.parentURL));
      if (!/\.[cm]?[jt]sx?$/.test(base))
        for (const ext of [".ts", ".tsx"])
          if (existsSync(base + ext)) return { url: pathToFileURL(base + ext).href, shortCircuit: true };
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url === VIRTUAL)
      return {
        format: "module",
        source: `export default ${JSON.stringify(listImages(join(PUBLIC, "pflanzen-bilder")))};`,
        shortCircuit: true,
      };
    if (url === "virtual:bildnachweise")
      return {
        format: "module",
        source:
          `import { readFileSync } from "node:fs"; import { parseCredits } from ${JSON.stringify(pathToFileURL(join(ROOT, "src/credits.ts")).href)};` +
          `export default parseCredits(readFileSync(${JSON.stringify(join(PUBLIC, "pflanzen-bilder/wiki/QUELLEN.txt"))}, "utf8"));`,
        shortCircuit: true,
      };
    if (url.startsWith("file:") && /\.tsx?$/.test(url) && !url.includes("/node_modules/")) {
      const file = fileURLToPath(url);
      const out = ts.transpileModule(readFileSync(file, "utf8"), {
        fileName: file,
        compilerOptions: {
          module: ts.ModuleKind.ESNext,
          target: ts.ScriptTarget.ES2022,
          jsx: ts.JsxEmit.ReactJSX,
          isolatedModules: true,
        },
      }).outputText;
      return {
        format: "module",
        source: out.replace(/import\.meta\.env/g, '({ BASE_URL: "/", DEV: false, PROD: true })'),
        shortCircuit: true,
      };
    }
    return nextLoad(url, context);
  },
});
