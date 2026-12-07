import declaration from "./extension.json" with { type: "json" };
import {
  CanvasError,
  createCanvas,
  joinSession,
} from "@github/copilot-sdk/extension";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
/** @type {Map<string, {view: "desktop" | "mobile", server?: import("node:http").Server | null, port?: number}>} */
const instances = new Map();

/** @typedef {{instanceId: string, input?: unknown}} CanvasContext */

/** @type {Record<string, import("@github/copilot-sdk/extension").CanvasAction["handler"]>} */
const actionHandlers = {
  set_view: async (context) => {
    const { instanceId, input } = context;
    if (
      !input ||
      typeof input !== "object" ||
      Array.isArray(input) ||
      (input.view !== "desktop" && input.view !== "mobile")
    ) {
      throw new CanvasError(
        "invalid_view",
        'View must be "desktop" or "mobile".',
      );
    }
    const state = instances.get(instanceId);
    if (!state) return { view: input.view };
    state.view = input.view;
    return { view: state.view };
  },
};

await joinSession({
  canvases: declaration.canvases.map((canvas) =>
    createCanvas({
      ...canvas,
      actions: canvas.actions.map((action) => ({
        ...action,
        handler: actionHandlers[action.name],
      })),
      /** @param {CanvasContext} context */
      open: async (context) => {
        const { instanceId } = context;
        let state = instances.get(instanceId);
        if (!state) {
          state = { view: "desktop" };
          instances.set(instanceId, state);
        }

        if (state.server) {
          if (typeof state.port !== "number") {
            throw new CanvasError(
              "server_start_failed",
              "The preview server port is unavailable.",
            );
          }
          return { url: `http://127.0.0.1:${state.port}/` };
        }

        const server = http.createServer((req, res) => {
          const parsed = new URL(req.url ?? "/", "http://127.0.0.1");
          if (parsed.pathname === "/state") {
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ view: state.view }));
            return;
          }
          if (parsed.pathname === "/action" && req.method === "POST") {
            let body = "";
            req.on("data", (/** @type {Buffer|string} */ chunk) => {
              body += chunk;
              if (body.length > 100_000) req.destroy();
            });
            req.on("end", () => {
              try {
                /** @type {{view?: unknown}} */
                const input = JSON.parse(body);
                if (input.view !== "desktop" && input.view !== "mobile")
                  throw new Error("Invalid view");
                state.view = input.view;
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ view: state.view }));
              } catch {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ error: "Invalid request" }));
              }
            });
            return;
          }

          const file =
            parsed.pathname === "/" ? "index.html" : parsed.pathname.slice(1);
          const safePath = path.resolve(here, file);
          const relativePath = path.relative(here, safePath);
          if (
            relativePath.startsWith("..") ||
            path.isAbsolute(relativePath) ||
            !fs.existsSync(safePath)
          ) {
            res.writeHead(404);
            res.end("Not found");
            return;
          }
          const extension = path.extname(safePath);
          /** @type {string} */
          let contentType = "application/octet-stream";
          if (extension === ".html") contentType = "text/html; charset=utf-8";
          if (extension === ".js")
            contentType = "text/javascript; charset=utf-8";
          if (extension === ".css") contentType = "text/css; charset=utf-8";
          if (extension === ".json") contentType = "application/json";
          if (extension === ".png") contentType = "image/png";
          res.writeHead(200, { "Content-Type": contentType });
          fs.createReadStream(safePath).pipe(res);
        });

        await new Promise((resolve) => {
          server.listen(0, "127.0.0.1", () => resolve(undefined));
        });
        state.server = server;
        const address = server.address();
        if (!address || typeof address === "string") {
          throw new CanvasError(
            "server_start_failed",
            "Could not determine the preview server port.",
          );
        }
        state.port = address.port;
        return { url: `http://127.0.0.1:${address.port}/` };
      },
      /** @param {CanvasContext} context */
      onClose: async (context) => {
        const { instanceId } = context;
        const state = instances.get(instanceId);
        const server = state?.server;
        if (server) {
          await new Promise((resolve) => {
            server.close(() => resolve(undefined));
          });
          state.server = null;
        }
      },
    }),
  ),
});
