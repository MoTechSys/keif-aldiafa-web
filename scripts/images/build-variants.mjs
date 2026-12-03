#!/usr/bin/env node
/**
 * build-variants.mjs — نسخ صور الكتالوج الجاهزة وقت البناء (D185).
 *
 * المشكلة: محسّن Vercel (`/_next/image`) حصته 5,000 تحويل/شهر على Hobby ومشتركة
 * بين مشاريع الفريق؛ حين تنفد يرجع 402 وتظهر الصور مكسورة (27% على الجوال، 2026-12-03).
 * الحل: نصغّر صور /images/catalog مرة واحدة هنا إلى /images/_v/<name>.<w>.webp
 * بالعروض نفسها التي يطلبها next/image (images.deviceSizes + imageSizes في
 * next.config.js)، و`src/lib/imageLoader.ts` يوجّه next/image إليها. صفر تحويل في Vercel.
 * العرض ≥ عرض الأصل = نسخة من الأصل (لا تكبير). الكاش: .next/cache/kimg (Vercel يحفظه).
 * يعمل تلقائياً قبل build/dev. الحارس scripts/check-images.mjs يفشل البناء إن نقص ملف.
 */
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import sharp from "sharp";
import cfg from "../../next.config.js";

const ROOT = process.cwd();
const SRC = join(ROOT, "public/images/catalog");
const OUT = join(ROOT, "public/images/_v");
const CACHE = join(ROOT, ".next/cache/kimg");
const WEBP = { quality: 74, effort: 4 };
const WIDTHS = [...new Set([...cfg.images.imageSizes, ...cfg.images.deviceSizes])].sort((a, b) => a - b);
const ENC = createHash("sha1").update(JSON.stringify(WEBP)).digest("hex").slice(0, 6);

const t0 = Date.now();
mkdirSync(OUT, { recursive: true }); mkdirSync(CACHE, { recursive: true });
const files = readdirSync(SRC).filter((f) => f.endsWith(".webp")).sort();
const keep = new Set(); let enc = 0, cached = 0;
sharp.concurrency(2);

for (const f of files) {
  const buf = readFileSync(join(SRC, f));
  const h = createHash("sha1").update(buf).digest("hex").slice(0, 10);
  const { width } = await sharp(buf).metadata();
  for (const w of WIDTHS) {
    const name = `${basename(f, ".webp")}.${w}.webp`; keep.add(name);
    const out = join(OUT, name), c = join(CACHE, `${ENC}.${h}.${w}.webp`);
    if (existsSync(c)) { copyFileSync(c, out); cached++; continue; }
    const data = w >= width ? buf : await sharp(buf).resize({ width: w }).webp(WEBP).toBuffer();
    writeFileSync(c, data); writeFileSync(out, data); enc++;
  }
}
let rm = 0;
for (const f of readdirSync(OUT)) if (!keep.has(f)) { rmSync(join(OUT, f)); rm++; }
const mb = [...keep].reduce((s, f) => s + statSync(join(OUT, f)).size, 0) / 1e6;
console.log(`▸ D185 نسخ الصور: ${files.length} صورة × ${WIDTHS.join("/")} = ${keep.size} ملف (${mb.toFixed(1)} MB) · رُمّز ${enc} · كاش ${cached} · حُذف ${rm} · ${((Date.now() - t0) / 1000).toFixed(0)}s`);
