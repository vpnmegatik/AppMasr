const arabicSlugRegex = /^[\u0600-\u06FF0-9\-\s]+$/;

export function toArabicSlug(input: string) {
  const normalized = input
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\u0600-\u06FF0-9-]/g, '')
    .replace(/-+/g, '-');

  return normalized;
}

export function isValidArabicSlug(slug: string) {
  return arabicSlugRegex.test(slug);
}
