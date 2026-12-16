// @ts-check
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";
const DIST_DIR = path.join(__dirname, "dist");
const DIST_INDEX = path.join(DIST_DIR, "index.html");

const app = express();

async function startServer() {
  if (fs.existsSync(DIST_INDEX)) {
    app.use(express.static(DIST_DIR));
    app.get("/", (_req, res) => {
      res.sendFile(DIST_INDEX);
    });
    app.use((_req, res) => {
      res.sendFile(DIST_INDEX);
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: "spa"
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, HOST, () => {
    const mode = fs.existsSync(DIST_INDEX) ? "static dist" : "vite middleware";
    console.log(`119 派遣模擬器 server (${mode}) running at http://${HOST}:${PORT}`);
  });
}

void startServer();
