#!/usr/bin/env node
/**
 * check-images.mjs — حارس الصور (D185). يعمل بعد `npm run build`.
 *   IM1  أي رابط /_next/image في HTML المبني = خطأ (يعني رجعنا لحصة Vercel → 402).
 *   IM2  كل رابط /images/_v/* أو /images/* في src/srcset موجود فعلاً في public/ = وإلا خطأ (صورة مكسورة).
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
const ROOT = process.cwd(), APP = join(ROOT, ".next/server/app"), PUB = join(ROOT, "public");
const walk = (d, o = []) => { for (const e of readdirSync(d, { withFileTypes: true })) { const f = join(d, e.name); e.isDirectory() ? walk(f, o) : o.push(f); } return o; };
if (!existsSync(APP)) { console.error("✗ check-images: شغّل npm run build أولاً"); process.exit(1); }
const errors = []; let pages = 0, refs = 0; const seen = new Set();
for (const file of walk(APP).filter((f) => f.endsWith(".html"))) {
  pages++; const html = readFileSync(file, "utf8").replace(/&amp;/g, "&"); const page = relative(APP, file);
  if (html.includes("/_next/image")) errors.push(`IM1 · ${page}: فيه /_next/image (${html.split("/_next/image").length - 1}×)`);
  for (const attr of html.match(/\b(?:src|srcSet|srcset|imageSrcSet)="[^"]*"/g) || []) {
    for (const part of attr.slice(attr.indexOf('"') + 1, -1).split(",")) {
      const u = part.trim().split(/\s+/)[0]; if (!u.startsWith("/images/")) continue;
      refs++; const p = decodeURIComponent(u.split(/[?#]/)[0]); if (seen.has(p)) continue; seen.add(p);
      if (!existsSync(join(PUB, p)) || statSync(join(PUB, p)).size === 0) errors.push(`IM2 · ${page}: ملف مفقود ${p}`);
    }
  }
}
console.log(`▸ check-images: ${pages} صفحة · ${refs} رابط صورة · ${seen.size} ملف مختلف · أخطاء ${errors.length}`);
if (errors.length) { errors.slice(0, 30).forEach((e) => console.error("  ✗ " + e)); process.exit(1); }
console.log("✅ لا /_next/image ولا صورة مفقودة.");
