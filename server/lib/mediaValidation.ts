const fileTypes: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const folders = new Set(["products", "categories", "banners", "testimonials"]);

export const MAX_MEDIA_BYTES = 8 * 1024 * 1024;

export function allowedImageType(contentType: string) {
  return fileTypes[contentType] ? { extension: fileTypes[contentType] } : null;
}

export function allowedMediaFolder(folder: string): folder is "products" | "categories" | "banners" | "testimonials" {
  return folders.has(folder);
}

export function safeMediaPath(path: unknown): path is string {
  if (typeof path !== "string" || path.length > 500) return false;
  if (path.includes("..") || path.startsWith("/") || path.includes("\\")) return false;
  const parts = path.split("/");
  return parts.length >= 2 && folders.has(parts[0]) && parts.every((part) => part.length > 0);
}
