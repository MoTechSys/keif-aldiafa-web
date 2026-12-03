/**
 * imageLoader.ts — loader مخصّص لـ next/image (D185).
 * صور الكتالوج ← النسخة الجاهزة /images/_v/<name>.<w>.webp (يولّدها
 * scripts/images/build-variants.mjs وقت البناء). أي صورة أخرى (شعارات، شركاء،
 * قصاصات، باركود) ← الملف الأصلي نفسه. لا شيء يمرّ على /_next/image (حصة Vercel).
 * `src` في وسم الصورة يبقى رابطاً ثابتاً حقيقياً يفهرسه Google.
 */
export default function keifLoader({ src, width }: { src: string; width: number; quality?: number }): string {
  const m = src.match(/^\/images\/catalog\/([^?#]+)\.webp(\?[^#]*)?$/);
  if (m) return `/images/_v/${m[1]}.${width}.webp${m[2] ?? ""}`;
  return `${src}${src.includes("?") ? "&" : "?"}w=${width}`;
}
