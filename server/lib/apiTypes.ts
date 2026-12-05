import type { IncomingMessage, ServerResponse } from "node:http";

/** Minimal Node request/response contract used by the local API routes. */
export type NodeApiRequest = IncomingMessage & {
  query: Record<string, string | string[] | undefined>;
  body?: unknown;
};

export type NodeApiResponse = ServerResponse & {
  status(code: number): NodeApiResponse;
  json(body: unknown): NodeApiResponse;
  send(body: string | Buffer): NodeApiResponse;
};
