import type { Actions } from './$types';
import * as cheerio from 'cheerio';

export const actions = {
    default: async ({ request }) => {
        const data = await request.formData();
        const url = data.get('url')?.toString();

        if (!url) {
            return { error: 'URL tidak boleh kosong' };
        }

        try {
            // Tambahkan protokol jika belum ada
            let targetUrl = url;
            if (!/^https?:\/\//i.test(targetUrl)) {
                if (targetUrl.startsWith('localhost') || targetUrl.startsWith('127.0.0.1')) {
                    targetUrl = 'http://' + targetUrl;
                } else {
                    targetUrl = 'https://' + targetUrl;
                }
            }

            const response = await fetch(targetUrl, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
                }
            });

            if (!response.ok) {
                let errorDetail = '';
                if (response.status === 403) {
                    errorDetail = 'Website menolak akses (Forbidden). Hal ini biasanya terjadi karena website memblokir sistem otomatis (bot/scraper), atau dilindungi oleh firewall seperti Cloudflare.';
                } else if (response.status === 404) {
                    errorDetail = 'Halaman tidak ditemukan (Not Found). Pastikan link URL yang dimasukkan sudah benar.';
                } else if (response.status >= 500) {
                    errorDetail = 'Terjadi masalah pada server website tujuan (Server Error). Web tersebut mungkin sedang down atau sibuk.';
                }

                return { 
                    error: `Gagal mengakses link (HTTP Error ${response.status}: ${response.statusText})`,
                    detail: errorDetail
                };
            }

            const html = await response.text();
            const $ = cheerio.load(html);

            const title = $('title').text();
            
            const metaTags: Array<{name?: string, content: string, property?: string}> = [];
            
            $('meta').each((i, elem) => {
                const name = $(elem).attr('name');
                const property = $(elem).attr('property');
                const content = $(elem).attr('content');
                
                if ((name || property) && content) {
                    metaTags.push({
                        name: name || undefined,
                        property: property || undefined,
                        content: content
                    });
                }
            });

            // Ekstrak data Open Graph
            let imageUrl = $('meta[property="og:image"]').attr('content') || $('meta[name="og:image"]').attr('content') || '';
            let imageError = null;

            if (imageUrl) {
                try {
                    // Pastikan URL gambar absolut
                    imageUrl = new URL(imageUrl, targetUrl).href;
                    
                    const imgRes = await fetch(imageUrl, {
                        method: 'HEAD',
                        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
                    });
                    
                    if (!imgRes.ok) {
                        // Jika server menolak HEAD, coba GET
                        if (imgRes.status === 405 || imgRes.status === 403) {
                            const imgGetRes = await fetch(imageUrl, {
                                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
                            });
                            if (!imgGetRes.ok) {
                                imageError = `Error HTTP ${imgGetRes.status}: ${imgGetRes.statusText}`;
                            } else {
                                // Batalkan download body jika berhasil agar hemat bandwidth
                                imgGetRes.body?.cancel();
                            }
                        } else {
                            imageError = `Error HTTP ${imgRes.status}: ${imgRes.statusText}`;
                        }
                    }
                } catch (e: any) {
                    imageError = `Koneksi gagal (${e.message})`;
                }
            }

            const og = {
                title: $('meta[property="og:title"]').attr('content') || $('meta[name="og:title"]').attr('content') || title,
                description: $('meta[property="og:description"]').attr('content') || $('meta[name="og:description"]').attr('content') || $('meta[name="description"]').attr('content') || '',
                image: imageUrl,
                imageError: imageError,
                url: $('meta[property="og:url"]').attr('content') || $('meta[name="og:url"]').attr('content') || targetUrl,
                siteName: $('meta[property="og:site_name"]').attr('content') || $('meta[name="og:site_name"]').attr('content') || ''
            };

            const recommendations: Array<{type: 'error' | 'warning' | 'success', message: string}> = [];

            if (!title) {
                recommendations.push({ type: 'error', message: 'Tag <title> tidak ditemukan. Ini sangat kritis untuk SEO. Tambahkan tag <title>Judul Halaman Anda</title> di dalam elemen <head>.' });
            } else if (title.length > 60) {
                recommendations.push({ type: 'warning', message: 'Judul halaman terlalu panjang (>60 karakter). Berpotensi terpotong di hasil pencarian Google. Persingkat judul Anda.' });
            }

            if (!og.description) {
                recommendations.push({ type: 'error', message: 'Meta Description tidak ditemukan. Tambahkan <meta name="description" content="..."> untuk menjelaskan isi konten Anda dan meningkatkan rasio klik (CTR).' });
            } else if (og.description.length > 160) {
                recommendations.push({ type: 'warning', message: 'Meta Description terlalu panjang. Sebaiknya kurangi teksnya hingga maksimal 160 karakter agar pas saat ditampilkan.' });
            }

            if (!og.image) {
                recommendations.push({ type: 'error', message: 'Gambar thumbnail (og:image) tidak ditemukan. Link Anda tidak akan menampilkan gambar saat dibagikan ke medsos. Tambahkan <meta property="og:image" content="URL_GAMBAR">.' });
            } else if (imageError) {
                recommendations.push({ type: 'error', message: `Gambar Open Graph rusak atau diblokir (${imageError}). Cek apakah URL gambar sudah benar, tidak dihapus, dan server mengizinkan akses publik (tidak dilindungi anti-bot).` });
            }

            if (!og.url) {
                recommendations.push({ type: 'warning', message: 'Tag og:url tidak ditemukan. Sebaiknya tambahkan <meta property="og:url" content="URL_HALAMAN"> sebagai penanda link resmi (kanonikal) halaman Anda.' });
            }

            if (recommendations.length === 0) {
                recommendations.push({ type: 'success', message: 'Sempurna! Seluruh komponen utama SEO dan Open Graph Anda (Title, Description, Image, URL) sudah valid dan terpasang dengan baik.' });
            }

            return { success: true, url: targetUrl, title, metaTags, og, recommendations };
        } catch (e: any) {
            return { 
                error: `Terjadi kesalahan jaringan atau sistem: ${e.message}`,
                detail: 'Koneksi gagal dilakukan. Hal ini bisa terjadi karena link tersebut tidak valid, website mati, atau memblokir akses secara penuh di level jaringan.'
            };
        }
    }
} satisfies Actions;
