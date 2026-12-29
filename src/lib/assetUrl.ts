const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/**
 * Prefixes public/ asset URLs with Next.js basePath when deployed under
 * a GitHub Pages subpath (e.g. /re-legend-zero), while keeping "/" for local dev.
 */
export function assetUrl(path: string): string {
  if (!path.startsWith("/")) return path;
  if (BASE_PATH && path.startsWith(`${BASE_PATH}/`)) return path;
  return `${BASE_PATH}${path}`;
}
