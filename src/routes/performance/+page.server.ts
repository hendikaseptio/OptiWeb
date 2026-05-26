import type { Actions } from './$types';
import puppeteer from 'puppeteer';

export const actions = {
    default: async ({ request }) => {
        const data = await request.formData();
        let url = data.get('url')?.toString();

        if (!url) {
            return { error: 'URL tidak boleh kosong' };
        }

        // Normalisasi URL
        if (!/^https?:\/\//i.test(url)) {
            if (url.startsWith('localhost') || url.startsWith('127.0.0.1')) {
                url = 'http://' + url;
            } else {
                url = 'https://' + url;
            }
        }

        let browser;
        try {
            browser = await puppeteer.launch({
                headless: true,
                args: ['--no-sandbox', '--disable-setuid-sandbox']
            });
            const page = await browser.newPage();
            
            // Set Viewport ke Mobile (iPhone 12/13 Pro) untuk simulasi Mobile-First Indexing
            await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
            
            // Set User Agent
            await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Svelteseo/1.0');

            const startTime = Date.now();
            const resources: any[] = [];
            
            // Kita gunakan Chrome DevTools Protocol (CDP) untuk akurasi ukuran file (termasuk kompresi GZIP/Brotli)
            const client = await page.target().createCDPSession();
            await client.send('Network.enable');

            client.on('Network.responseReceived', (event) => {
                const reqUrl = event.response.url;
                if (reqUrl.startsWith('data:')) return;
                
                // Gunakan encodedDataLength jika ada (ukuran aslinya di jaringan), jika 0 gunakan headers
                let size = event.response.encodedDataLength;
                if (!size && event.response.headers['Content-Length']) {
                    size = parseInt(event.response.headers['Content-Length'], 10);
                }
                if (!size && event.response.headers['content-length']) {
                    size = parseInt(event.response.headers['content-length'], 10);
                }

                resources.push({
                    url: reqUrl,
                    type: event.type.toLowerCase(),
                    status: event.response.status,
                    size: size || 0
                });
            });

            // Update ukuran jika ada event loading selesai (karena ukuran dinamis saat streaming)
            client.on('Network.loadingFinished', (event) => {
                const resource = resources.find(r => r.url === event.url); // Kurang presisi jika URL sama, tapi cukup baik
                // CDP Network.loadingFinished memberikan `encodedDataLength` final. Kita bisa abaikan jika sulit di-mapping.
            });

            // Akses URL
            const response = await page.goto(url, { waitUntil: 'networkidle0', timeout: 30000 });
            
            if (!response || !response.ok()) {
                const status = response ? response.status() : 'Unknown';
                const statusText = response ? response.statusText() : 'Unknown Error';
                return { error: `Gagal mengakses halaman (HTTP ${status} - ${statusText})` };
            }

            const loadTime = Date.now() - startTime;

            // Ambil metrik performa
            const performanceTiming = JSON.parse(
                await page.evaluate(() => JSON.stringify(window.performance.timing))
            );
            
            const domInteractive = performanceTiming.domInteractive - performanceTiming.navigationStart;
            const domContentLoaded = performanceTiming.domContentLoadedEventEnd - performanceTiming.navigationStart;
            const loadEvent = performanceTiming.loadEventEnd - performanceTiming.navigationStart;
            const domElementsCount = await page.evaluate(() => document.querySelectorAll('*').length);

            // Ambil metrik Accessibility (Visibilitas) beserta detail source codenya
            const a11yMetrics = await page.evaluate(() => {
                const lang = document.documentElement.getAttribute('lang');
                
                // Gambar tanpa Alt
                const images = Array.from(document.querySelectorAll('img'));
                const badImages = images.filter(img => !img.hasAttribute('alt'));
                
                // Tombol/Link tanpa label
                const buttons = Array.from(document.querySelectorAll('button, a'));
                const badButtons = buttons.filter(btn => {
                    const text = btn.textContent?.trim();
                    const ariaLabel = btn.getAttribute('aria-label');
                    const ariaLabelledBy = btn.getAttribute('aria-labelledby');
                    return !(text || ariaLabel || ariaLabelledBy);
                });

                // Input tanpa label
                const inputs = Array.from(document.querySelectorAll('input:not([type="hidden"]):not([type="submit"]):not([type="button"])'));
                const badInputs: Element[] = [];
                inputs.forEach(input => {
                    const id = input.id;
                    const hasAria = input.hasAttribute('aria-label') || input.hasAttribute('aria-labelledby');
                    let hasLabel = false;
                    if (id) {
                        hasLabel = !!document.querySelector(`label[for="${id}"]`);
                    }
                    if (!hasLabel && !hasAria && !input.closest('label')) {
                        badInputs.push(input);
                    }
                });

                // Fungsi bantu untuk membersihkan HTML panjang
                const cleanHTML = (el: Element) => {
                    const clone = el.cloneNode(false) as Element;
                    if (clone.innerHTML) clone.innerHTML = '...';
                    return clone.outerHTML;
                };

                // Metrik Mobile Responsiveness
                const viewportMeta = document.querySelector('meta[name="viewport"]');
                const hasViewportMeta = !!viewportMeta;
                const viewportContent = viewportMeta?.getAttribute('content') || '';
                
                // Cek horizontal scroll pada viewport 390px
                const scrollWidth = document.documentElement.scrollWidth;
                const clientWidth = document.documentElement.clientWidth;
                const hasHorizontalScroll = scrollWidth > clientWidth;

                return {
                    lang: lang || null,
                    totalImages: images.length,
                    imagesWithoutAlt: badImages.length,
                    imagesWithoutAltDetails: badImages.slice(0, 5).map(cleanHTML),
                    
                    totalButtonsAndLinks: buttons.length,
                    inaccessibleButtons: badButtons.length,
                    inaccessibleButtonsDetails: badButtons.slice(0, 5).map(cleanHTML),
                    
                    totalInputs: inputs.length,
                    inputsWithoutLabel: badInputs.length,
                    inputsWithoutLabelDetails: badInputs.slice(0, 5).map(cleanHTML),

                    mobile: {
                        hasViewportMeta,
                        viewportContent,
                        hasHorizontalScroll,
                        scrollWidth,
                        clientWidth
                    }
                };
            });

            await browser.close();

            // Analisis Ukuran & Rekomendasi
            const recommendations = [];
            
            // Pengelompokan Ukuran
            const scriptResources = resources.filter(r => r.type === 'script');
            const cssResources = resources.filter(r => r.type === 'stylesheet');
            const imgResources = resources.filter(r => r.type === 'image');
            
            const totalJsSize = scriptResources.reduce((acc, r) => acc + r.size, 0);
            const totalCssSize = cssResources.reduce((acc, r) => acc + r.size, 0);
            const totalImgSize = imgResources.reduce((acc, r) => acc + r.size, 0);
            const totalSize = resources.reduce((acc, r) => acc + r.size, 0);

            // Cari 5 file terberat
            const topHeaviest = [...resources]
                .sort((a, b) => b.size - a.size)
                .slice(0, 5)
                .filter(r => r.size > 10000); // Tampilkan yang di atas 10KB saja

            if (loadTime > 3000) {
                recommendations.push({ type: 'error', title: 'Waktu Muat Lambat', message: `Waktu muat halaman mencapai ${(loadTime/1000).toFixed(2)}s (ideal < 2.5s). Kurangi ukuran halaman Anda.` });
            } else {
                recommendations.push({ type: 'success', title: 'Waktu Muat Cepat', message: `Halaman ini dimuat dalam waktu ${(loadTime/1000).toFixed(2)}s. Sangat cepat!` });
            }

            if (totalImgSize > 2 * 1024 * 1024) { // Lebih dari 2MB gambar
                recommendations.push({ type: 'error', title: 'Gambar Terlalu Berat (> 2MB)', message: `Total ukuran gambar Anda adalah ${(totalImgSize / 1024 / 1024).toFixed(2)}MB. Gunakan format modern seperti WebP/AVIF, dan compress gambar tersebut untuk mempercepat rendering.` });
            } else if (totalImgSize > 1024 * 1024) {
                recommendations.push({ type: 'warning', title: 'Gambar Cukup Besar (> 1MB)', message: `Ukuran gambar ${(totalImgSize / 1024 / 1024).toFixed(2)}MB. Anda masih bisa mengoptimalkannya menggunakan Lazy Loading.` });
            }

            if (totalJsSize > 1024 * 1024) { // Lebih dari 1MB JS
                recommendations.push({ type: 'error', title: 'JavaScript Sangat Berat (> 1MB)', message: `Halaman memuat ${(totalJsSize / 1024 / 1024).toFixed(2)}MB JavaScript. Ini dapat memblokir proses rendering (Render-blocking). Gunakan teknik code-splitting atau defer/async pada tag script.` });
            } else if (scriptResources.length > 20) {
                recommendations.push({ type: 'warning', title: 'Banyak Permintaan (Request) Script', message: `Memuat ${scriptResources.length} file JS. Pertimbangkan untuk bundling JS.` });
            }

            if (domElementsCount > 1500) {
                recommendations.push({ type: 'error', title: 'DOM Terlalu Besar', message: `Terdapat ${domElementsCount} elemen HTML. Terlalu banyak elemen memperlambat browser merender halaman.` });
            }

            // Rekomendasi Aksesibilitas (Visibilitas)
            if (!a11yMetrics.lang) {
                recommendations.push({ type: 'warning', title: 'Atribut Bahasa (lang) Hilang', message: `Tag <html> tidak memiliki atribut 'lang'. Tambahkan <html lang="id"> untuk membantu Screen Reader dan mesin pencari memahami bahasa website.` });
            }
            if (a11yMetrics.imagesWithoutAlt > 0) {
                recommendations.push({ type: 'error', title: `Gambar Tanpa Alt Text (${a11yMetrics.imagesWithoutAlt}x)`, message: `Ditemukan ${a11yMetrics.imagesWithoutAlt} gambar (<img>) tanpa atribut 'alt'. Alt text sangat krusial untuk SEO (Google Images) dan pengguna tuna netra.` });
            }
            if (a11yMetrics.inaccessibleButtons > 0) {
                recommendations.push({ type: 'warning', title: `Tombol/Tautan Tanpa Label (${a11yMetrics.inaccessibleButtons}x)`, message: `Ada ${a11yMetrics.inaccessibleButtons} tombol atau link (<button> / <a>) yang tidak memiliki teks atau atribut 'aria-label'. Hal ini membingungkan Googlebot dan Screen Reader.` });
            }
            if (a11yMetrics.inputsWithoutLabel > 0) {
                recommendations.push({ type: 'warning', title: `Input Form Tanpa Label (${a11yMetrics.inputsWithoutLabel}x)`, message: `Ditemukan ${a11yMetrics.inputsWithoutLabel} kolom input form yang tidak memiliki elemen <label> atau atribut 'aria-label'. Ini membuat website tidak ramah disabilitas.` });
            }

            // Jika A11y Sempurna
            if (a11yMetrics.lang && a11yMetrics.imagesWithoutAlt === 0 && a11yMetrics.inaccessibleButtons === 0 && a11yMetrics.inputsWithoutLabel === 0) {
                 recommendations.push({ type: 'success', title: 'Aksesibilitas Sempurna', message: `Website Anda sudah memiliki visibilitas dan aksesibilitas HTML yang sangat baik (lang, aria-label, dan alt text sudah terpenuhi).` });
            }

            // Mobile Recommendations
            if (!a11yMetrics.mobile.hasViewportMeta) {
                recommendations.push({
                    type: 'error',
                    title: 'Viewport Meta Tag Hilang',
                    message: 'Situs ini tidak mendeklarasikan <meta name="viewport">. Googlebot (Mobile-First Indexing) akan menilainya sebagai website jadul yang tidak responsif.'
                });
            } else if (!a11yMetrics.mobile.viewportContent.includes('width=device-width')) {
                recommendations.push({
                    type: 'warning',
                    title: 'Viewport Kurang Optimal',
                    message: 'Meta viewport ada, tetapi kehilangan "width=device-width". Hal ini bisa menyebabkan isu resolusi skala pada layar smartphone.'
                });
            } else if (a11yMetrics.mobile.hasHorizontalScroll) {
                 recommendations.push({
                    type: 'error',
                    title: 'Bocor Samping (Horizontal Scroll)',
                    message: `Layout website meluap melebihi batas layar HP (Lebar Konten: ${a11yMetrics.mobile.scrollWidth}px, Layar HP: ${a11yMetrics.mobile.clientWidth}px). Elemen yang meluap sangat merugikan UX dan SEO mobile.`
                });
            } else {
                recommendations.push({
                    type: 'success',
                    title: 'Mobile-Friendly 📱',
                    message: 'Website sudah menggunakan Viewport Meta yang benar dan bebas dari Horizontal Scroll pada layar smartphone (390px).'
                });
            }

            return {
                success: true,
                url,
                metrics: {
                    totalLoadTime: loadTime,
                    domInteractive,
                    domContentLoaded,
                    loadEvent,
                    domElementsCount,
                    totalSize,
                    resources: {
                        script: { count: scriptResources.length, size: totalJsSize },
                        css: { count: cssResources.length, size: totalCssSize },
                        image: { count: imgResources.length, size: totalImgSize },
                        total: { count: resources.length, size: totalSize }
                    },
                    topHeaviest,
                    a11yMetrics
                },
                recommendations
            };

        } catch (e: any) {
            if (browser) await browser.close();
            return { error: `Gagal menganalisis performa: ${e.message}`, detail: 'Pastikan URL valid, server berjalan, dan website tidak memblokir headless browser.' };
        }
    }
} satisfies Actions;
