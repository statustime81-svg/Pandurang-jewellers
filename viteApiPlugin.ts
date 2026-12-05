import { readdir } from "node:fs/promises";
import path from "node:path";
import type { IncomingMessage, ServerResponse } from "node:http";
import type { Plugin, ViteDevServer } from "vite";

type RouteModule = {
  default?: (req: any, res: any) => unknown;
  config?: { api?: { bodyParser?: boolean } };
};
type ApiRoute = { file: string; segments: string[]; score: number };
type LocalApiRequest = IncomingMessage & {
  query: Record<string, string | string[] | undefined>;
  body?: unknown;
};

async function collectRoutes(root: string, current = root): Promise<ApiRoute[]> {
  const entries = await readdir(current, { withFileTypes: true });
  const routes: ApiRoute[] = [];
  for (const entry of entries) {
    const absolute = path.join(current, entry.name);
    if (entry.isDirectory()) {
      if (!entry.name.startsWith("_")) routes.push(...await collectRoutes(root, absolute));
      continue;
    }
    if (!entry.isFile() || !entry.name.endsWith(".ts") || entry.name.startsWith("_")) continue;
    const relative = path.relative(root, absolute).replaceAll(path.sep, "/").replace(/\.ts$/, "");
    const segments = relative.split("/");
    if (segments.at(-1) === "index") segments.pop();
    routes.push({ file: `/api/${relative}`, segments, score: segments.reduce((total, part) => total + (part.startsWith("[") ? 0 : 1), 0) });
  }
  return routes;
}

function matchRoute(route: ApiRoute, pathname: string) {
  const parts = pathname.replace(/^\/api\/?/, "").split("/").filter(Boolean);
  if (parts.length !== route.segments.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < parts.length; i += 1) {
    const routePart = route.segments[i];
    if (routePart.startsWith("[") && routePart.endsWith("]")) {
      params[routePart.slice(1, -1)] = decodeURIComponent(parts[i]);
    } else if (routePart !== parts[i]) return null;
  }
  return params;
}

async function readRequestBody(req: IncomingMessage, parseJson: boolean) {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  const raw = Buffer.concat(chunks);
  if (!raw.length) return undefined;
  if (!parseJson) return raw;
  const text = raw.toString("utf8");
  try { return JSON.parse(text); } catch { return text; }
}

function addResponseHelpers(res: ServerResponse) {
  const response = res as any;
  response.status = (statusCode: number) => { response.statusCode = statusCode; return response; };
  response.json = (body: unknown) => {
    if (!response.headersSent) response.setHeader("Content-Type", "application/json; charset=utf-8");
    response.end(JSON.stringify(body));
    return response;
  };
  response.send = (body: string | Buffer) => { response.end(body); return response; };
  return response;
}

async function installApiMiddleware(server: ViteDevServer, apiRoot: string) {
  const routes = (await collectRoutes(apiRoot)).sort((a, b) => b.score - a.score);
  server.middlewares.use(async (incoming, outgoing, next) => {
    const req = incoming as LocalApiRequest;
    const res = outgoing as ServerResponse;
    const requestUrl = new URL(req.url ?? "/", "http://localhost");
    if (!requestUrl.pathname.startsWith("/api/")) return next();
    const selected = routes.map(route => ({ route, params: matchRoute(route, requestUrl.pathname) })).find(item => item.params);
    if (!selected) return next();

    try {
      const module = await server.ssrLoadModule(selected.route.file) as RouteModule;
      if (typeof module.default !== "function") {
        res.statusCode = 500;
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        return res.end(JSON.stringify({ error: "API route does not export a handler." }));
      }
      const query: Record<string, string | string[]> = {};
      for (const [key, value] of requestUrl.searchParams) {
        const previous = query[key];
        query[key] = previous === undefined ? value : Array.isArray(previous) ? [...previous, value] : [previous, value];
      }
      Object.assign(query, selected.params);
      req.query = query;
      req.body = await readRequestBody(req, module.config?.api?.bodyParser !== false);
      await module.default(req, addResponseHelpers(res));
      if (!res.writableEnded) res.end();
    } catch (error) {
      server.ssrFixStacktrace(error as Error);
      console.error(`[local api] ${requestUrl.pathname}`, error);
      if (!res.headersSent) {
        res.statusCode = 500;
        res.setHeader("Content-Type", "application/json; charset=utf-8");
      }
      if (!res.writableEnded) res.end(JSON.stringify({ error: "Local API request failed. Check the Vite terminal for details." }));
    }
  });
}

export function localApiPlugin(): Plugin {
  return {
    name: "pandurang-local-node-api",
    async configureServer(server) {
      await installApiMiddleware(server, path.resolve(process.cwd(), "api"));
    },
  };
}
