<h1 align="center">
  طاقچه دانلودر — نسخه وب<br>
  Taaghche Downloader Web
</h1>

<p align="center">
  <a href="https://hamedafra.github.io/taaghche-downloader-web/"><img src="https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-00897B?style=flat-square" alt="Live Demo"></a>
  <img src="https://img.shields.io/badge/Client--Side-100%25%20Browser-2E7D32?style=flat-square" alt="100% Browser">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/hamedafra/taaghche-downloader-web?style=flat-square&label=license" alt="MIT License"></a>
</p>

<p align="center">
  <a href="#فارسی">فارسی</a> · <a href="#english">English</a>
</p>

---

<div dir="rtl">

## فارسی

**طاقچه دانلودر (نسخه وب)** یک وب‌اپلیکیشن مدرن و کاملاً سمت مرورگر برای جستجو، مرور و دانلود مستقیم کتاب‌های [طاقچه](https://taaghche.com) (با فرمت **EPUB** و **PDF**) است — ساخته‌شده بر پایه‌ی [پلاگین طاقچه برای KOReader](https://github.com/hamedafra/taaghche-downloader).

🌐 **نسخه آنلاین:** [hamedafra.github.io/taaghche-downloader-web](https://hamedafra.github.io/taaghche-downloader-web/)

### امکانات

- **کاملاً سمت مرورگر (Client-Side):** تمام عملیات رمزگشایی (AES-128 و ChaCha20) و تزریق جلد EPUB مستقیماً داخل مرورگر خودتان انجام می‌شود؛ اطلاعات ورود فقط در `localStorage` مرورگر شما ذخیره می‌گردد.
- **جستجو و مرور کامل:** جستجو بر اساس عنوان، نویسنده یا موضوع با ۶ حالت مرتب‌سازی، مرور بخش‌های **کتاب‌های تازه**، **کتاب‌های الکترونیکی**، **بی‌نهایت پیشنهادی**، **کتاب‌های رایگان** و درخت کامل و زنده‌ی **دسته‌بندی‌ها و زیردسته‌ها** (دریافت مستقیم از طاقچه).
- **کتاب‌های من:** دسترسی به کتابخانه‌ی شخصی طاقچه در ۴ تب (**کتاب الکترونیکی**، **اشتراک بی‌نهایت**، **نشان‌شده‌ها** و **کتاب صوتی**).
- **دانلود مستقیم EPUB و PDF:** پشتیبانی از کتاب‌های **خریداری‌شده**، اشتراک **بی‌نهایت**، کتاب‌های **رایگان** و **نمونه‌ی رایگان**، همراه با نوار پیشرفت زنده و امکان لغو دانلود.
- **افزودن خودکار جلد تمام‌صفحه به EPUB:** جلد کتاب را به‌صورت صفحه‌ی اول تمام‌صفحه (SVG استاندارد) و متادیتای EPUB 2/3 داخل فایل قرار می‌دهد تا در هر کتاب‌خوانی (Kindle، KOReader، Apple Books، Calibre و…) درست نمایش داده شود.
- **طراحی واکنش‌گرا و دو پوسته:** رابط کاربری فارسی (RTL) با فونت `Vazirmatn` و حالت روشن و تیره (Light / Dark).

### پراکسی CORS (Cloudflare Worker)

نسخه‌ی آنلاین روی GitHub Pages به‌صورت پیش‌فرض به یک **Cloudflare Worker** بی‌حافظه (Stateless) متصل است و بدون هیچ تنظیم اضافه‌ای کار می‌کند. تمام عملیات رمزگشایی و ساخت EPUB همچنان صددرصد داخل مرورگر شما انجام می‌شود و Worker هیچ داده‌ای ذخیره نمی‌کند.

اگر ترجیح می‌دهید از **Worker شخصی خودتان** استفاده کنید (رایگان تا ۱۰۰٬۰۰۰ درخواست روزانه):

1. وارد [داشبورد Cloudflare](https://dash.cloudflare.com) شوید و از مسیر **Workers & Pages ← Create ← Create Worker** یک Worker جدید بسازید (یا داخل پوشه‌ی `worker/` دستور `npx wrangler deploy` را بزنید).
2. محتوای فایل [`worker/worker.js`](worker/worker.js) را داخل آن قرار دهید و **Deploy** کنید.
3. در وب‌اپ روی آیکون **تنظیمات** (چرخ‌دنده) بزنید، آدرس Worker خودتان را وارد و ذخیره کنید.

### اجرای محلی (بدون نیاز به Worker برای مرور و جستجو)

طاقچه روی `localhost` دسترسی CORS را باز گذاشته است؛ برای اجرای محلی:

```bash
npm install
npm run dev
```

سپس در مرورگر آدرس `http://localhost:3000` را باز کنید.

</div>

---

## English

**Taaghche Downloader Web** is a modern, 100% client-side web application to browse, search, and download your Persian **EPUB** and **PDF** books from [Taaghche](https://taaghche.com) — built on the same protocol and cryptography as [taaghche-downloader (KOReader plugin)](https://github.com/hamedafra/taaghche-downloader).

🌐 **Live App:** [hamedafra.github.io/taaghche-downloader-web](https://hamedafra.github.io/taaghche-downloader-web/)

### Features

- **100% Browser-Side Decryption & EPUB Packaging:** Pure-JS AES-128, DJB ChaCha20, PKCS#7, and `fflate`-based EPUB cover injection (full-screen SVG page-1 cover + EPUB 2/3 metadata).
- **Full Discovery & Library:** Search with 6 sort modes, browse New Releases, E-books, Infinity Editor's Picks, Free Books, dynamic live **Categories** tree, and all 4 **My Library** tabs.
- **Direct Downloads:** Supports purchased books, Taaghche Infinity subscriptions, free books, and free samples (both EPUB & PDF) with streaming progress bar and cancellation.
- **Stateless Cloudflare Worker CORS Proxy:** Included in [`worker/worker.js`](worker/worker.js) (strictly allowlists Taaghche domains only) so the app works smoothly on GitHub Pages, plus direct API support on `localhost`.

### Local Development

```bash
npm install
npm run test:crypto
npm run dev
```

---

<sub>Licensed under the [MIT License](LICENSE). This is an unofficial personal project and is not affiliated with, endorsed by, or sponsored by Taaghche.</sub>
