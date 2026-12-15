function normalizedBase(): string {
  const base = import.meta.env.BASE_URL;
  return base.endsWith('/') ? base : `${base}/`;
}

/**
 * Build a URL that respects the site's configured `base` path.
 * Works for both local development (`/`) and GitHub Pages (`/ai-futures-nz/`).
 */
export function url(path = ''): string {
  return `${normalizedBase()}${path.replace(/^\/+/, '')}`;
}

/**
 * Remove the configured base path from a pathname so navigation
 * highlighting can compare routes like `/about` reliably.
 */
export function stripBase(pathname: string): string {
  const base = normalizedBase();
  let path = pathname;

  if (base !== '/') {
    const bareBase = base.slice(0, -1);
    if (path === bareBase) {
      path = '/';
    } else if (path.startsWith(base)) {
      path = `/${path.slice(base.length)}`;
    }
  }

  if (!path.startsWith('/')) path = `/${path}`;
  path = path.replace(/\/+$/, '');
  return path === '' ? '/' : path;
}
