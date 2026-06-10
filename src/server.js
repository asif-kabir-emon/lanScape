import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  getNetworkSummary,
  getSavedDevices,
  scanLocalNetwork,
  scanPortsForHost,
  testInternetSpeed
} from "./scanner.js";

const rootDir = fileURLToPath(new URL("..", import.meta.url));
const publicDir = join(rootDir, "public");
const defaultPort = Number(process.env.PORT || 4173);
const appRoutes = new Set(["/", "/overview", "/devices", "/ports", "/speed", "/wifi"]);

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml"
};

function json(res, statusCode, payload) {
  const body = JSON.stringify(payload, null, 2);
  res.writeHead(statusCode, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store"
  });
  res.end(body);
}

async function readRequestBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  if (!chunks.length) return {};

  const raw = Buffer.concat(chunks).toString("utf8");
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function parseQuery(req) {
  return new URL(req.url, `http://${req.headers.host}`);
}

async function serveStatic(req, res) {
  const url = parseQuery(req);
  const requestedPath = appRoutes.has(url.pathname) ? "/index.html" : url.pathname;
  const safePath = normalize(decodeURIComponent(requestedPath)).replace(/^(\.\.[/\\])+/, "");
  const filePath = join(publicDir, safePath);

  if (!filePath.startsWith(publicDir)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  try {
    const file = await readFile(filePath);
    res.writeHead(200, {
      "content-type": contentTypes[extname(filePath)] || "application/octet-stream"
    });
    res.end(req.method === "HEAD" ? undefined : file);
  } catch {
    res.writeHead(404);
    res.end("Not found");
  }
}

async function route(req, res) {
  const url = parseQuery(req);

  try {
    if (req.method === "GET" && url.pathname === "/api/summary") {
      json(res, 200, await getNetworkSummary());
      return;
    }

    if (req.method === "GET" && url.pathname === "/api/devices") {
      json(res, 200, await getSavedDevices());
      return;
    }

    if (req.method === "GET" && url.pathname === "/api/scan") {
      const deep = url.searchParams.get("deep") === "true";
      json(res, 200, await scanLocalNetwork({ deep }));
      return;
    }

    if (req.method === "POST" && url.pathname === "/api/ports") {
      const body = await readRequestBody(req);
      json(res, 200, await scanPortsForHost(body.host, body.ports));
      return;
    }

    if (req.method === "GET" && url.pathname === "/api/speed") {
      json(res, 200, await testInternetSpeed());
      return;
    }

    if (req.method === "GET" && url.pathname === "/api/speed/stream") {
      res.writeHead(200, {
        "content-type": "text/event-stream; charset=utf-8",
        "cache-control": "no-store, no-transform",
        "connection": "keep-alive",
        "x-accel-buffering": "no"
      });
      res.flushHeaders?.();
      let connected = true;
      req.once("close", () => {
        connected = false;
      });
      const send = (event, payload) => {
        if (!connected || res.writableEnded) return;
        res.write(`event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`);
      };
      try {
        const result = await testInternetSpeed({
          onProgress: (progress) => send("progress", progress)
        });
        send("complete", result);
      } catch (error) {
        send("failure", { error: error.message || "Internet speed test failed" });
      } finally {
        if (!res.writableEnded) res.end();
      }
      return;
    }

    if (req.method === "GET" || req.method === "HEAD") {
      await serveStatic(req, res);
      return;
    }

    json(res, 405, { error: "Method not allowed" });
  } catch (error) {
    json(res, 500, {
      error: error.message || "Unexpected scan error"
    });
  }
}

export function createServer() {
  return http.createServer(route);
}

export function startServer({ host = "127.0.0.1", port = defaultPort } = {}) {
  const server = createServer();

  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, host, () => {
      server.off("error", reject);
      const address = server.address();
      const actualPort = typeof address === "object" && address ? address.port : port;
      resolve({ server, host, port: actualPort, url: `http://${host}:${actualPort}` });
    });
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  startServer({ port: defaultPort })
    .then(({ url }) => {
      console.log(`Local Network Scanner running at ${url}`);
    })
    .catch((error) => {
      if (error.code === "EADDRINUSE") {
        console.error(`Port ${defaultPort} is already in use.`);
        console.error(`Open http://localhost:${defaultPort} if the scanner is already running.`);
        console.error(`Or stop the existing process with: lsof -nP -iTCP:${defaultPort} -sTCP:LISTEN`);
        process.exit(1);
      }

      console.error(error.message || error);
      process.exit(1);
    });
}
