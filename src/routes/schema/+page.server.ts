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
            const response = await fetch(url, { 
                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
                signal: AbortSignal.timeout(10000)
            });
            
            if (!response.ok) {
                return { error: `Gagal mengakses halaman utama (HTTP ${response.status})` };
            }

            const html = await response.text();
            const $ = cheerio.load(html);
            
            const schemas: any[] = [];
            $('script[type="application/ld+json"]').each((_, el) => {
                try {
                    const content = $(el).html();
                    if (content) {
                        const parsed = JSON.parse(content);
                        if (Array.isArray(parsed)) {
                            schemas.push(...parsed);
                        } else {
                            schemas.push(parsed);
                        }
                    }
                } catch (e) {
                    // Invalid JSON inside ld+json script, ignore or log
                }
            });

            return {
                success: true,
                url,
                schemas,
                hasSchema: schemas.length > 0,
                schemaTypes: Array.from(new Set(schemas.map(s => s['@type']))).filter(Boolean)
            };

        } catch (e: any) {
            return { error: `Gagal mengekstrak Schema: ${e.message}`, detail: 'Pastikan URL valid dan server web mengizinkan crawler.' };
        }
    }
} satisfies Actions;
