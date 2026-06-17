import type { Actions } from './$types';
import * as cheerio from 'cheerio';
import puppeteer from 'puppeteer';

export const actions = {
    default: async ({ request }) => {
        const data = await request.formData();
        let url = data.get('url')?.toString();

        if (!url) {
            return { error: 'URL tidak boleh kosong' };
        }

        // Normalisasi URL
        let isHttps = false;
        if (!/^https?:\/\//i.test(url)) {
            if (url.startsWith('localhost') || url.startsWith('127.0.0.1')) {
                url = 'http://' + url;
            } else {
                url = 'https://' + url;
                isHttps = true;
            }
        } else {
            isHttps = url.startsWith('https://');
        }

        try {
            const response = await fetch(url, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Svelteseo/SecurityScanner'
                }
            });

            if (!response.ok) {
                return { error: `Gagal mengakses website (HTTP ${response.status})` };
            }

            const headers = response.headers;
            const securityHeaders = {
                hsts: headers.get('strict-transport-security'),
                csp: headers.get('content-security-policy'),
                xFrame: headers.get('x-frame-options'),
                xContentType: headers.get('x-content-type-options'),
            };

            const html = await response.text();
            const $ = cheerio.load(html);

            // Cek Form & CSRF Token
            const forms = $('form[method="post"], form[method="POST"]');
            let totalPostForms = forms.length;
            let formsWithoutCsrf = 0;
            const csrfMissingFormsHtml: string[] = [];

            forms.each((_, el) => {
                const formHtml = $(el).html() || '';
                // Deteksi input hidden yang biasa digunakan framework (Laravel, Django, Express, dll)
                const hasCsrfInput = $(el).find('input[name*="csrf"], input[name="_token"], input[name="authenticity_token"], input[name="__RequestVerificationToken"]').length > 0;
                
                // Beberapa SPA (React/Vue/Svelte) menggunakan Cookie-to-Header atau Meta tag, kita cek meta tag sekalian
                const hasCsrfMeta = $('meta[name="csrf-token"]').length > 0;

                if (!hasCsrfInput && !hasCsrfMeta) {
                    formsWithoutCsrf++;
                    
                    // Bersihkan isi form agar tidak terlalu panjang, ambil tag pembuka saja
                    const clone = $(el).clone().empty();
                    csrfMissingFormsHtml.push(clone.prop('outerHTML') || '<form...>');
                }
            });

            const recommendations = [];

            // --- Puppeteer Analysis ---
            let browser;
            const cspViolations: string[] = [];
            const corsErrors: string[] = [];
            let blockedDomains: string[] = [];

            try {
                browser = await puppeteer.launch({
                    headless: true,
                    args: ['--no-sandbox', '--disable-setuid-sandbox']
                });
                const page = await browser.newPage();

                page.on('console', (msg) => {
                    if (msg.type() === 'error') {
                        const text = msg.text();
                        if (text.includes('Content Security Policy') || text.includes('CSP') || text.includes('Refused to')) {
                            cspViolations.push(text);
                            // Coba ekstrak domain yang terblokir
                            const match = text.match(/to connect to '([^']+)'/);
                            if (match && match[1]) {
                                try {
                                    const parsedUrl = new URL(match[1]);
                                    blockedDomains.push(parsedUrl.origin);
                                } catch(e) {}
                            }
                        } else if (text.includes('CORS') || text.includes('Access-Control-Allow-Origin')) {
                            corsErrors.push(text);
                        }
                    }
                });

                page.on('pageerror', (err) => {
                    const text = err.message;
                    if (text.includes('Content Security Policy') || text.includes('CSP') || text.includes('Refused to')) {
                        cspViolations.push(text);
                    } else if (text.includes('CORS')) {
                        corsErrors.push(text);
                    }
                });

                // Menunggu halaman dimuat dengan networkidle2
                await page.goto(url, { waitUntil: 'networkidle2', timeout: 15000 });
            } catch (err: any) {
                console.error("Puppeteer error:", err);
            } finally {
                if (browser) await browser.close();
            }

            // Bersihkan duplikat domain
            blockedDomains = [...new Set(blockedDomains)];

            if (cspViolations.length > 0) {
                recommendations.push({
                    type: 'error',
                    title: `Pelanggaran CSP Terdeteksi (${cspViolations.length})`,
                    message: 'Simulasi browser mendeteksi adanya resource atau koneksi yang diblokir oleh CSP. ' + (blockedDomains.length > 0 ? `Domain terblokir: ${blockedDomains.join(', ')}` : 'Cek panel Simulasi Browser untuk detail.')
                });
            }

            if (corsErrors.length > 0) {
                recommendations.push({
                    type: 'error',
                    title: `Error CORS Terdeteksi (${corsErrors.length})`,
                    message: 'Simulasi browser mendeteksi adanya koneksi yang diblokir oleh CORS policy. Pastikan server API mengizinkan domain Anda.'
                });
            }
            // --- End Puppeteer ---

            // Evaluasi HTTPS
            if (!isHttps && !url.includes('localhost') && !url.includes('127.0.0.1')) {
                recommendations.push({
                    type: 'error',
                    title: 'Enkripsi SSL/TLS Tidak Ditemukan',
                    message: 'Website Anda tidak menggunakan HTTPS. Data yang dikirimkan (termasuk password) bisa disadap (Man-in-the-Middle attack). Segera pasang sertifikat SSL.'
                });
            } else {
                recommendations.push({
                    type: 'success',
                    title: 'Protokol HTTPS Aktif',
                    message: 'Koneksi ke website terenkripsi dengan aman.'
                });
            }

            // Evaluasi CSRF
            if (totalPostForms > 0) {
                if (formsWithoutCsrf > 0) {
                    recommendations.push({
                        type: 'error',
                        title: `Kerentanan CSRF Terdeteksi (${formsWithoutCsrf} Form)`,
                        message: `Ditemukan form POST yang tidak memiliki token CSRF tersembunyi. Hal ini memungkinkan penyerang untuk mengeksekusi aksi atas nama user yang sedang login (Cross-Site Request Forgery).`
                    });
                } else {
                    recommendations.push({
                        type: 'success',
                        title: 'Perlindungan CSRF Kuat',
                        message: 'Semua form POST terpantau menggunakan pengamanan token CSRF.'
                    });
                }
            } else {
                 recommendations.push({
                    type: 'info',
                    title: 'Tidak Ada Form POST',
                    message: 'Tidak ada form interaktif berisiko yang ditemukan pada halaman ini.'
                });
            }

            // Evaluasi Headers
            if (!securityHeaders.csp) {
                recommendations.push({
                    type: 'warning',
                    title: 'Content-Security-Policy (CSP) Hilang',
                    message: 'Header CSP tidak diset. CSP sangat efektif mencegah serangan Cross-Site Scripting (XSS) dengan membatasi dari mana script boleh dieksekusi.'
                });
            }
            if (!securityHeaders.xFrame) {
                recommendations.push({
                    type: 'warning',
                    title: 'X-Frame-Options Hilang',
                    message: 'Website rentan terhadap Clickjacking karena tidak mencegah halamannya dimuat di dalam <iframe>.'
                });
            }
            if (!securityHeaders.xContentType) {
                recommendations.push({
                    type: 'warning',
                    title: 'MIME-Sniffing Tidak Dicegah',
                    message: 'Header X-Content-Type-Options: nosniff tidak ada. Browser berpotensi mengeksekusi file non-script sebagai script yang berbahaya.'
                });
            }

            return {
                success: true,
                url,
                isHttps,
                securityHeaders,
                csrf: {
                    totalPostForms,
                    formsWithoutCsrf,
                    csrfMissingFormsHtml: csrfMissingFormsHtml.slice(0, 3)
                },
                recommendations,
                puppeteerAnalysis: {
                    cspViolations: [...new Set(cspViolations)],
                    corsErrors: [...new Set(corsErrors)],
                    blockedDomains
                }
            };

        } catch (e: any) {
            return { error: `Gagal menganalisis keamanan: ${e.message}` };
        }
    }
} satisfies Actions;
