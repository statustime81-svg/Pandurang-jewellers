import { adaptFetchHandler } from "../../server/lib/apiHandlerAdapter.js";
import { jsonResponse, requireAdmin } from "../../server/lib/requireAdmin.js";
import { allowedImageType, allowedMediaFolder, MAX_MEDIA_BYTES, safeMediaPath } from "../../server/lib/mediaValidation.js";

const BUCKET = "pandurang-media";

async function fetchHandler(request: Request) {
    const auth = await requireAdmin(request);
    if ("response" in auth) return auth.response;

    if (request.method === "GET") {
      const url = new URL(request.url);
      const folder = url.searchParams.get("folder") ?? "products";
      if (!allowedMediaFolder(folder)) return jsonResponse({ error: "Invalid media folder." }, 400);

      const { data, error } = await auth.client.storage.from(BUCKET).list(folder, {
        limit: 100,
        sortBy: { column: "created_at", order: "desc" },
      });
      if (error) return jsonResponse({ error: error.message }, 500);

      const files = (data ?? []).filter((item) => item.name && item.id).map((item) => {
        const path = folder + "/" + item.name;
        return {
          name: item.name,
          path,
          size: item.metadata?.size ?? 0,
          contentType: item.metadata?.mimetype ?? "",
          createdAt: item.created_at ?? null,
          publicUrl: auth.client.storage.from(BUCKET).getPublicUrl(path).data.publicUrl,
        };
      });
      return jsonResponse({ data: files });
    }

    if (request.method === "POST") {
      let body: Record<string, unknown>;
      try { body = await request.json() as Record<string, unknown>; }
      catch { return jsonResponse({ error: "Request body must be valid JSON." }, 400); }

      const folder = typeof body.folder === "string" ? body.folder : "";
      const contentType = typeof body.contentType === "string" ? body.contentType : "";
      const originalName = typeof body.name === "string" ? body.name : "";
      const sizeBytes = Number(body.sizeBytes);
      const imageType = allowedImageType(contentType);

      if (!allowedMediaFolder(folder)) return jsonResponse({ error: "Invalid media folder." }, 400);
      if (!imageType) return jsonResponse({ error: "Only JPEG, PNG, and WebP images are allowed." }, 400);
      if (!Number.isInteger(sizeBytes) || sizeBytes <= 0 || sizeBytes > MAX_MEDIA_BYTES) return jsonResponse({ error: "Image must be between 1 byte and 8 MB." }, 400);
      if (!originalName.trim() || originalName.length > 200) return jsonResponse({ error: "Image filename is invalid." }, 400);

      const fileStem = originalName.replace(/\.[^.]*$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "image";
      const path = folder + "/" + Date.now() + "-" + crypto.randomUUID() + "-" + fileStem + "." + imageType.extension;
      const { data, error } = await auth.client.storage.from(BUCKET).createSignedUploadUrl(path, { upsert: false });
      if (error || !data) return jsonResponse({ error: error?.message ?? "Could not prepare the upload." }, 500);
      return jsonResponse({ data: { path: data.path, token: data.token, bucket: BUCKET } }, 201);
    }

    if (request.method === "DELETE") {
      let body: Record<string, unknown>;
      try { body = await request.json() as Record<string, unknown>; }
      catch { return jsonResponse({ error: "Request body must be valid JSON." }, 400); }
      const path = body.path;
      if (!safeMediaPath(path)) return jsonResponse({ error: "Invalid media path." }, 400);

      const { error } = await auth.client.storage.from(BUCKET).remove([path]);
      if (error) return jsonResponse({ error: error.message }, 400);
      await auth.client.from("audit_logs").insert({
        actor_id: auth.userId,
        action: "media.deleted",
        entity_type: "storage_object",
        metadata: { path },
      });
      return jsonResponse({ data: { path } });
    }

    return jsonResponse({ error: "Method not allowed." }, 405);
}

export default adaptFetchHandler(fetchHandler);
