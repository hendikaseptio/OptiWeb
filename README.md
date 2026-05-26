# 🚀 OptiWeb SaaS Toolkit

OptiWeb adalah platform audit website modern dan komprehensif yang dirancang untuk menganalisis metrik SEO, Aksesibilitas, Performa, dan Keamanan dengan antarmuka **Glassmorphism** premium. Dibangun menggunakan performa tinggi dari **SvelteKit** dan kekuatan otomatisasi dari **Puppeteer & Cheerio**.

## ✨ Fitur Utama (6 Tools in 1)

1. **🔍 SEO & Open Graph Analyzer**
   Ekstrak dan evaluasi Meta Tags, struktur Heading, serta tag Open Graph (Facebook/Twitter). Menampilkan visualisasi kartu pratinjau sosial media yang akurat.

2. **⚡ Performance & Mobile Insight**
   Menggunakan *Headless Browser (Puppeteer)* untuk mengukur secara persis waktu render (Network Idle), ukuran aset DOM, CSS, dan JS. Dilengkapi dengan Simulator **Mobile-First Indexing** (Viewport 390px) untuk mendeteksi isu *Horizontal Scroll*.

3. **🗺️ Sitemap Generator & Intelligence**
   Menganalisis file `robots.txt` lalu melakukan *Web Crawling* (Cheerio) untuk mengekstrak seluruh tautan internal web secara otomatis dan menyajikannya menjadi format `sitemap.xml` yang siap didaftarkan ke Google Search Console.

4. **🛡️ Security Scanner**
   Sistem intelijen yang memindai kerentanan web dasar. Melakukan deteksi keberadaan **HTTP Security Headers** (HSTS, CSP, X-Frame-Options) dan **Serangan CSRF** (Cross-Site Request Forgery) pada tag `<form>`.

5. **🔗 404 Broken Link Checker**
   Mencegah hancurnya UX dan reputasi SEO dengan memindai puluhan tautan di website secara konkuren (Concurrent PING) untuk mendeteksi link mati (*HTTP 404 / 500*).

6. **🧠 Schema Markup Validator**
   Membongkar struktur JSON-LD (`application/ld+json`) pada website Anda untuk memastikan data siap dibaca oleh mesin pencari sebagai *Rich Snippets* (Rating, Resep, Artikel, Produk).

## 🛠️ Tech Stack

- **Framework**: SvelteKit (Svelte 5)
- **Styling**: Tailwind CSS v4
- **Icons**: Lucide Svelte
- **Scraping & Automation**: Puppeteer & Cheerio

## 🚀 Cara Menjalankan (Development)

1. Pastikan Anda telah menginstal Node.js (versi 18+ direkomendasikan).
2. Install dependencies:
   ```bash
   npm install
   ```
3. Jalankan server development SvelteKit:
   ```bash
   npm run dev
   ```
4. Buka `http://localhost:5173` di browser Anda.

## 📦 Build untuk Production

Untuk menyebarkan aplikasi ke produksi, jalankan perintah build:

```bash
npm run build
```
Lalu jalankan server produksi Anda (bisa menggunakan *Node adapter* atau platform seperti Vercel/Netlify).

---
*Dibangun dengan ❤️ oleh Hendika.*
