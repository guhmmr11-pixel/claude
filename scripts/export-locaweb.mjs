// Prepara a pasta out/ (gerada por `next build` com output: "export") para a Locaweb.
// 1. Calcula o SHA-256 de cada <script> inline das páginas e grava a Content-Security-Policy
//    no out/.htaccess a partir de deploy/locaweb/htaccess.template.
// 2. Coloca regras de cache nas pastas de arquivos estáticos e de imagens.
// 3. Remove arquivos ocultos que não devem ir para o servidor (ex.: .gitkeep).
// 4. Confere se não sobrou nada sensível ou inesperado.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.cwd();
const out = join(root, "out");
const deploy = join(root, "deploy", "locaweb");

if (!existsSync(join(out, "index.html"))) {
  console.error("out/index.html não existe. Rode `next build` com output: \"export\" antes.");
  process.exit(1);
}

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

// Remove arquivos ocultos copiados de public/ (o .htaccess é gravado depois).
for (const file of walk(out)) {
  const name = file.split(/[\\/]/).pop();
  if (name.startsWith(".")) rmSync(file);
}

// Hashes dos scripts inline (sem atributo src) de todas as páginas HTML.
const hashes = new Set();
const inlineScript = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
const htmlFiles = walk(out).filter((file) => file.endsWith(".html"));
for (const file of htmlFiles) {
  const html = readFileSync(file, "utf8");
  for (const match of html.matchAll(inlineScript)) {
    if (!match[1]) continue;
    hashes.add(`'sha256-${createHash("sha256").update(match[1], "utf8").digest("base64")}'`);
  }
}

const template = readFileSync(join(deploy, "htaccess.template"), "utf8");
if (!template.includes("__SCRIPT_HASHES__")) {
  console.error("deploy/locaweb/htaccess.template sem o marcador __SCRIPT_HASHES__.");
  process.exit(1);
}
writeFileSync(join(out, ".htaccess"), template.replace("__SCRIPT_HASHES__", [...hashes].sort().join(" ")));

if (existsSync(join(out, "_next", "static"))) {
  writeFileSync(join(out, "_next", "static", ".htaccess"), readFileSync(join(deploy, "htaccess-static-assets"), "utf8"));
}
if (existsSync(join(out, "images"))) {
  writeFileSync(join(out, "images", ".htaccess"), readFileSync(join(deploy, "htaccess-images"), "utf8"));
}

// Conferência final: nada de mapas de código, variáveis de ambiente ou código do servidor.
const files = walk(out).map((file) => relative(out, file).replaceAll("\\", "/"));
const forbidden = files.filter((file) => /(\.map|\.env[^/]*|\.ts|\.tsx|package(-lock)?\.json)$/.test(file));
if (forbidden.length) {
  console.error("Arquivos que não deveriam ir para o servidor:\n" + forbidden.join("\n"));
  process.exit(1);
}

const bytes = walk(out).reduce((sum, file) => sum + statSync(file).size, 0);
console.log(
  `Pasta out/ pronta para a Locaweb: ${files.length} arquivos, ${(bytes / 1024 / 1024).toFixed(1)} MB, ` +
    `${htmlFiles.length} páginas, ${hashes.size} scripts inline liberados na CSP.`
);
