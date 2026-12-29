// Servidor local mínimo para conferir a pasta out/ antes de enviar à Locaweb.
// Uso: npm run build && npm run preview  →  http://localhost:4173
// Só para teste local: não aplica os cabeçalhos do .htaccess (isso é papel do Apache).
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, sep } from "node:path";

const out = join(process.cwd(), "out");
const port = Number(process.env.PORT) || 4173;
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2"
};

if (!existsSync(join(out, "index.html"))) {
  console.error("Rode `npm run build` antes: a pasta out/ ainda não existe.");
  process.exit(1);
}

createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url ?? "/", "http://localhost").pathname);
  let file = normalize(join(out, pathname));
  if (!file.startsWith(out + sep) && file !== out) {
    response.writeHead(403).end();
    return;
  }
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  if (!existsSync(file) && existsSync(`${file}.html`)) file = `${file}.html`;

  const found = existsSync(file) && statSync(file).isFile() && !file.split(sep).pop().startsWith(".");
  const target = found ? file : join(out, "404.html");
  response.writeHead(found ? 200 : 404, { "Content-Type": types[extname(target)] ?? "application/octet-stream" });
  createReadStream(target).pipe(response);
}).listen(port, () => console.log(`Prévia do site exportado: http://localhost:${port}`));
