import site from '../data/site.json';

const base = site.siteUrl.replace(/\/+$/, '');

/** Build an absolute URL from a site path: "/blog" -> "https://www.cleandoro.com/blog" */
export const absoluteUrl = (path = '/') => {
  if (/^https?:\/\//.test(path)) return path;
  const clean = path === '/' ? '/' : `/${path.replace(/^\/+/, '').replace(/\/+$/, '')}`;
  return clean === '/' ? `${base}/` : `${base}${clean}`;
};
