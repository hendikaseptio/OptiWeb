import type { Actions } from './$types';
import * as cheerio from 'cheerio';

export const actions = {
    default: async ({ request }) => {
        const data = await request.formData();
        let urlStr = data.get('url')?.toString();

        if (!urlStr) {
            return { error: 'URL tidak boleh kosong' };
        }

        if (!/^https?:\/\//i.test(urlStr)) {
            if (urlStr.startsWith('localhost') || urlStr.startsWith('127.0.0.1')) {
                urlStr = 'http://' + urlStr;
            } else {
                urlStr = 'https://' + urlStr;
            }
        }

        try {
            const urlObj = new URL(urlStr);
            const origin = urlObj.origin;

            let canBeCrawled = true;
            let crawlMessage = 'Website dapat dipetakan (crawling diizinkan).';
            let sitemapExists = false;
            let existingSitemapUrl = '';
            
            // 1. Check robots.txt
            try {
                const robotsRes = await fetch(`${origin}/robots.txt`);
                if (robotsRes.ok) {
                    const robotsText = await robotsRes.text();
                    
                    // Simple check if everything is disallowed
                    if (robotsText.includes('Disallow: /') && robotsText.includes('User-agent: *')) {
                        canBeCrawled = false;
                        crawlMessage = 'Website diblokir dari mesin pencari melalui robots.txt (Disallow: /). Hapus baris ini agar Google dapat mengindeks halaman Anda.';
                    }

                    // Extract sitemap from robots.txt if specified
                    const sitemapMatch = robotsText.match(/Sitemap:\s*(https?:\/\/[^\s]+)/i);
                    if (sitemapMatch) {
                        existingSitemapUrl = sitemapMatch[1];
                        sitemapExists = true;
                    }
                }
            } catch (e) {
                // Ignore error if robots.txt doesn't exist
            }

            // 2. Check default sitemap.xml if not found in robots
            if (!sitemapExists) {
                try {
                    const defaultSitemap = `${origin}/sitemap.xml`;
                    const sitemapRes = await fetch(defaultSitemap, { method: 'HEAD' });
                    if (sitemapRes.ok) {
                        sitemapExists = true;
                        existingSitemapUrl = defaultSitemap;
                    }
                } catch (e) {}
            }

            // 3. Generate Sitemap if it doesn't exist and can be crawled
            let generatedSitemapXml = '';
            let mappedUrls: string[] = [];

            if (!sitemapExists && canBeCrawled) {
                const mainPageRes = await fetch(urlStr);
                if (!mainPageRes.ok) {
                    return { error: `Gagal mengakses halaman utama untuk mapping (HTTP ${mainPageRes.status})` };
                }

                const html = await mainPageRes.text();
                const $ = cheerio.load(html);
                
                const links = new Set<string>();
                links.add(origin + '/'); // Always add root

                $('a').each((_, el) => {
                    const href = $(el).attr('href');
                    if (!href) return;
                    
                    // Skip anchors, mailto, tel, javascript
                    if (href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) return;

                    try {
                        const resolvedUrl = new URL(href, urlStr);
                        // Only add internal links
                        if (resolvedUrl.origin === origin) {
                            // Strip hash fragments
                            resolvedUrl.hash = '';
                            links.add(resolvedUrl.href);
                        }
                    } catch (e) {
                        // Invalid URL
                    }
                });

                mappedUrls = Array.from(links).slice(0, 500); // Limit up to 500 urls

                // Build XML string
                const xmlUrls = mappedUrls.map(link => {
                    return `  <url>\n    <loc>${link}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>${link === origin + '/' ? '1.0' : '0.8'}</priority>\n  </url>`;
                }).join('\n');

                generatedSitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${xmlUrls}\n</urlset>`;
            }

            return {
                success: true,
                url: urlStr,
                canBeCrawled,
                crawlMessage,
                sitemapExists,
                existingSitemapUrl,
                generatedSitemapXml,
                mappedUrlCount: mappedUrls.length
            };

        } catch (e: any) {
            return { error: `URL tidak valid atau server tidak merespon: ${e.message}` };
        }
    }
} satisfies Actions;
