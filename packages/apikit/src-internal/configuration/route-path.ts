const ROUTE_ROOT = '/';
const TRAILING_SLASHES_PATTERN = /\/+$/u;
const QUERY_OR_FRAGMENT_PATTERN = /[?#]/u;

export function resolveRoutePath(value: string, label: string): string {
  const path = value.trim();

  if (!path) throw new Error(`${label} must not be empty.`);
  if (!path.startsWith(ROUTE_ROOT)) throw new Error(`${label} must start with slash.`);
  if (path === ROUTE_ROOT) throw new Error(`${label} must not be root path.`);
  if (QUERY_OR_FRAGMENT_PATTERN.test(path)) throw new Error(`${label} must not contain query string or fragment.`);

  return path.replace(TRAILING_SLASHES_PATTERN, '');
}
