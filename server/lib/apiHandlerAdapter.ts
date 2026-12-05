import type { NodeApiRequest, NodeApiResponse } from "./apiTypes.js";

/** Bridges Fetch-style routes to the shared Node request/response contract. */
export function adaptFetchHandler(
  handle: (request: Request) => Promise<Response | void> | Response | void,
) {
  return async function nodeApiHandler(req: NodeApiRequest, res: NodeApiResponse) {
    const protocol = String(req.headers["x-forwarded-proto"] ?? "https").split(",")[0];
    const host = String(req.headers.host ?? "localhost");
    const url = new URL(req.url ?? "/", `${protocol}://${host}`);
    const headers = new Headers();
    for (const [name, value] of Object.entries(req.headers)) {
      if (Array.isArray(value)) headers.set(name, value.join(", "));
      else if (value !== undefined) headers.set(name, String(value));
    }

    const method = (req.method ?? "GET").toUpperCase();
    let body: BodyInit | undefined;
    if (method !== "GET" && method !== "HEAD" && req.body !== undefined) {
      body = typeof req.body === "string" ? req.body : JSON.stringify(req.body);
      if (!headers.has("content-type")) headers.set("content-type", "application/json");
    }

    try {
      const response = await handle(new Request(url, { method, headers, body }));
      if (!response) {
        return res.status(500).json({ error: "The API route finished without a response." });
      }
      response.headers.forEach((value, name) => res.setHeader(name, value));
      const payload = await response.text();
      return res.status(response.status).send(payload);
    } catch (error) {
      console.error("Node API route failed", error);
      return res.status(500).json({ error: "The server could not complete the request." });
    }
  };
}
