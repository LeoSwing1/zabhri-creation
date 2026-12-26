/** The public origin, used anywhere a link has to be absolute. */
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://zabhricreations.com';

/** Turns a site-relative path into the absolute URL crawlers and link previews need. */
export const absolute = (path: string) =>
  /^https?:\/\//i.test(path) ? path : new URL(path, siteUrl).toString();
