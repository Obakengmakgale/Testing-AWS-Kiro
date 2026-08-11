/**
 * Lightweight className utility — merges conditional class strings without
 * a runtime dependency on clsx/tailwind-merge. Accepts strings, undefined,
 * null, and false (falsy values are filtered out).
 */
export const cn = (...classes: (string | undefined | null | false)[]): string =>
  classes.filter(Boolean).join(' ');
