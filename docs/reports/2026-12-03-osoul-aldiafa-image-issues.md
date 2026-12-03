# أصول الضيافة — المشاكل المعروفة (للوكيل التالي)

> 2026-12-03 · Claude (Anthropic) · **تشخيص فقط — لم يُعدَّل أي شيء في مستودعات أصول الضيافة.**
> المنشور: `asoulaldiafa.com` ← مشروع Vercel `osoul-aldiafa-v2` ← `MoTechSys/osoul-aldiafa-v2` فرع `master` (Next 16.3).
> نسخة التجريب: `MoTechSys/osoul-aldiafa-v3` فرع `main` (Next 14.2) — يجرّب المالك فيها ثم ينقل.

## 1. الصور مكسورة (أولوية قصوى) — نفس مشكلة كيف
- الموقع في **نفس فريق Vercel** `motechsys-projects` (خطة Hobby) ← يستهلك **نفس حصة 5,000 تحويل/شهر**.
- قيس 2026-12-03: رئيسيته فيها 1,052 رابط `/_next/image` (346 نسخة مختلفة)؛ عيّنة 120 → **75 ترجع 402 (62%)**.
- `next.config` (v2 و v3): `formats: ["image/avif","image/webp"]` + 6 `deviceSizes` + 8 `imageSizes` ← كل صورة حتى 28 نسخة. قيم جودة مختلفة (70/88/90 في v2).
- 20 ملفاً تستعمل `next/image` (v2) · 19 (v3). صور public: 169 / 11MB (v2) · 55 / 3.3MB (v3).
- **الحل المجرّب في كيف (D185)** وينقل كما هو تقريباً: `scripts/images/build-variants.mjs` + `src/lib/imageLoader.ts` + `images.loader="custom"` + حارس `check-images.mjs` (في `keif-aldiafa-web`). يجب تعديل مسار المصدر (`public/images/**` كله وليس catalog فقط) وفحص `remotePatterns` (images.unsplash.com مستعمل في ملف واحد — يُستبدل بصورة محلية أو `unoptimized`).
- ما دام أصول الضيافة على المحسّن، **سيستهلك الحصة ويكسر صور أي مشروع آخر في الفريق** (كيف بعد D185 لم يعد يعتمد عليها).

## 2. الاستضافة
- الدومين `asoulaldiafa.com` على Cloudflare (NS: justin/linda.ns.cloudflare.com) ويشير إلى Vercel. المالك يريد نقله إلى **Cloudflare Pages** لاحقاً.
- تنبيه: Cloudflare Images المجاني أيضاً 5,000 تحويل — النقل وحده لا يحل الصور؛ الحل = صور جاهزة وقت البناء أولاً ثم النقل.
- للنقل: `output: "export"` (أو OpenNext) · ملف `src/app/sitemap-images.xml/route.ts` يجب أن يصير ثابتاً · الحفاظ على نفس الروابط حرفياً (SEO) · يحتاج Cloudflare API Token (Pages:Edit + DNS:Edit).

## 3. أمان / ترتيب
- `osoul-aldiafa-v2` **مستودع عام (Public)** — الكود مكشوف. يُنصح بجعله Private.
- `keif-aldiafa-web` أيضاً **Public**.
- توكنات وردت في المحادثة 2026-12-03 يجب أن يبطلها المالك: GitHub `ghp_2K2g…`، Vercel `vcp_3Tee…` (صالح حتى 2027-02-01)، والقديمان `vcp_3EMV…`/`vcp_6Vs1…` (منتهيان).

## 4. لم يُفحص بعد
- كود v2/v3 من الداخل (فقط next.config وعدد الملفات) · أداء/Lighthouse · SEO الصفحات · الفرق بين v2 و v3.
