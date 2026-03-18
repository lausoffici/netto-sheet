/**
 * Descarga node.exe (Windows x64) para empaquetar con Electron.
 */
import fs from "fs";
import https from "https";
import path from "path";
import { fileURLToPath } from "url";
import { createWriteStream } from "fs";
import { pipeline } from "stream/promises";
import AdmZip from "adm-zip";

const NODE_VER = process.env.NETTO_NODE_WIN_VERSION || "20.18.1";
const zipName = `node-v${NODE_VER}-win-x64.zip`;
const url = `https://nodejs.org/dist/v${NODE_VER}/${zipName}`;
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "electron", "vendor", "node-win");
const zipPath = path.join(outDir, zipName);
const nodeExe = path.join(outDir, "node.exe");

fs.mkdirSync(outDir, { recursive: true });

if (fs.existsSync(nodeExe)) {
  console.log("node.exe ya existe en electron/vendor/node-win");
  process.exit(0);
}

console.log("Descargando", url);
await new Promise((resolve, reject) => {
  const f = createWriteStream(zipPath);
  https
    .get(url, (res) => {
      if (res.statusCode === 302 || res.statusCode === 301) {
        https
          .get(res.headers.location, (r2) => pipeline(r2, f).then(resolve).catch(reject))
          .on("error", reject);
        return;
      }
      if (res.statusCode !== 200) {
        reject(new Error(`HTTP ${res.statusCode}`));
        return;
      }
      pipeline(res, f).then(resolve).catch(reject);
    })
    .on("error", reject);
});

const zip = new AdmZip(zipPath);
const folder = `node-v${NODE_VER}-win-x64`;
zip.extractAllTo(outDir, true);
const nested = path.join(outDir, folder, "node.exe");
if (!fs.existsSync(nested)) {
  console.error("No se encontró", nested);
  process.exit(1);
}
fs.copyFileSync(nested, nodeExe);
fs.rmSync(path.join(outDir, folder), { recursive: true, force: true });
fs.unlinkSync(zipPath);
console.log("OK:", nodeExe);
