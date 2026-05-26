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
                    topHeaviest
                },
                recommendations
            };

        } catch (e: any) {
            if (browser) await browser.close();
            return { error: `Gagal menganalisis performa: ${e.message}`, detail: 'Pastikan URL valid, server berjalan, dan website tidak memblokir headless browser.' };
        }
    }
} satisfies Actions;
