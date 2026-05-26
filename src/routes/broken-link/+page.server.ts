import type { Actions } from './$types';
import * as cheerio from 'cheerio';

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

        try {
            // Kita gunakan fetch standar untuk kecepatan daripada Puppeteer
            const response = await fetch(url, { 
                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0' },
                signal: AbortSignal.timeout(15000)
            });
            
            if (!response.ok) {
                return { error: `Gagal mengakses halaman utama (HTTP ${response.status})` };
            }

            const html = await response.text();
            const $ = cheerio.load(html);
            
            const links = new Set<string>();
            $('a[href]').each((_, el) => {
                const href = $(el).attr('href')?.trim();
                if (href && !href.startsWith('javascript:') && !href.startsWith('mailto:') && !href.startsWith('tel:') && !href.startsWith('#')) {
                    try {
                        const resolvedUrl = new URL(href, url).href;
                        links.add(resolvedUrl);
                    } catch (e) {
                        // ignore invalid urls
                    }
                }
            });

            // Batasi maksimal 40 link unik untuk menghindari timeout vercel/serverless
            const maxCheck = 40;
            const linksToCheck = Array.from(links).slice(0, maxCheck);
            const results = [];
            
            // Batch checking (5 paralel sekaligus)
            const chunkSize = 5;
            for (let i = 0; i < linksToCheck.length; i += chunkSize) {
                const chunk = linksToCheck.slice(i, i + chunkSize);
                const chunkResults = await Promise.all(
                    chunk.map(async (link) => {
                        try {
                            // Coba HEAD request dulu agar hemat bandwidth
                            const res = await fetch(link, { 
                                method: 'HEAD', 
                                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0' },
                                signal: AbortSignal.timeout(5000)
                            });
                            
                            // Beberapa server menolak HEAD dengan 405 (Method Not Allowed) atau 404 keliru, jadi fallback ke GET
                            if (res.status === 405 || res.status === 404 || res.status === 403) {
                                const resGet = await fetch(link, { 
                                    method: 'GET', 
                                    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
                                    signal: AbortSignal.timeout(5000)
                                });
                                return { url: link, status: resGet.status, ok: resGet.ok };
                            }
                            return { url: link, status: res.status, ok: res.ok };
                        } catch (e: any) {
                            // Biasanya karena timeout atau DNS tidak ditemukan
                            return { url: link, status: 0, ok: false, error: e.name === 'TimeoutError' ? 'Timeout' : 'Network Error' };
                        }
                    })
                );
                results.push(...chunkResults);
            }

            const brokenLinks = results.filter(r => !r.ok);
            const validLinks = results.filter(r => r.ok);

            return {
                success: true,
                url,
                metrics: {
                    totalScraped: links.size,
                    totalChecked: linksToCheck.length,
                    brokenCount: brokenLinks.length,
                    validCount: validLinks.length,
                },
                brokenLinks,
                validLinks
            };

        } catch (e: any) {
            return { error: `Gagal melakukan pemindaian: ${e.message}`, detail: 'Pastikan URL valid dan server dapat diakses.' };
        }
    }
} satisfies Actions;
