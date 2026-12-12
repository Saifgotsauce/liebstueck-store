// The store runs without trailing slashes: /shop/ answers with a redirect to /shop. Canonical links, hreflang and the
// sitemap must name the URL that actually answers 200, or search engines see a redirect on every page.
export const noSlash = (p: string) => (p.length > 1 && p.endsWith('/') ? p.slice(0, -1) : p);
