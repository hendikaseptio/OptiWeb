<script lang="ts">
    import { page } from '$app/state';
    import { enhance } from '$app/forms';
    import { beforeNavigate, goto } from '$app/navigation';
    import type { ActionData } from './$types';
    import { Map, Loader2, AlertTriangle, CheckCircle, XCircle, FileCode2, Copy, ShieldAlert, Check, Search, Bot } from '@lucide/svelte';

    let { form }: { form: ActionData } = $props();
    let loading = $state(false);
    let copySuccess = $state(false);

    let showNavWarning = $state(false);
    let pendingNav = $state<{ url: URL | null, bypass: boolean }>({ url: null, bypass: false });

    beforeNavigate(({ to, cancel }) => {
        if (form?.success && !pendingNav.bypass && to?.url) {
            cancel();
            pendingNav.url = to.url;
            showNavWarning = true;
        }
    });

    function confirmLeave() {
        showNavWarning = false;
        pendingNav.bypass = true;
        if (pendingNav.url) {
            goto(pendingNav.url.href);
        }
    }

    function copyToClipboard() {
        if (form?.generatedSitemapXml) {
            navigator.clipboard.writeText(form.generatedSitemapXml);
            copySuccess = true;
            setTimeout(() => copySuccess = false, 2000);
        }
    }
</script>

<svelte:head>
    <title>OptiWeb - Sitemap & Crawler Tool</title>
    <meta name="description" content="Otomatis merayapi tautan internal website Anda untuk membuat sitemap XML yang siap didaftarkan ke Google Search Console." />
    <meta property="og:title" content="OptiWeb - Sitemap & Crawler Tool" />
    <meta property="og:description" content="Otomatis merayapi tautan internal website Anda untuk membuat sitemap XML yang siap didaftarkan ke Google Search Console." />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="OptiWeb - Sitemap & Crawler Tool" />
    <meta name="twitter:description" content="Otomatis merayapi tautan internal website Anda untuk membuat sitemap XML yang siap didaftarkan ke Google Search Console." />
    <link rel="canonical" href="https://optiweb.app/sitemap" />
</svelte:head>

<div class="min-h-screen bg-slate-50 dark:bg-[#09090b] text-slate-900 dark:text-slate-200 font-['Outfit'] relative overflow-hidden selection:bg-amber-500/30 transition-colors duration-500">
    <!-- Ambient Background Glows -->
    <div class="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-amber-500/15 dark:bg-amber-600/10 blur-[120px] pointer-events-none"></div>
    <div class="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-rose-500/10 dark:bg-rose-600/10 blur-[120px] pointer-events-none"></div>
    <div class="absolute top-[40%] right-[-10%] w-[30%] h-[30%] rounded-full bg-orange-500/10 dark:bg-orange-600/10 blur-[100px] pointer-events-none"></div>

    <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28 lg:py-32 space-y-12 lg:space-y-16">
        
        <!-- Header -->
        <div class="text-center space-y-6 max-w-3xl mx-auto">
            <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 backdrop-blur-md shadow-lg dark:shadow-2xl mb-4 transition-transform hover:scale-105 cursor-default">
                <span class="flex h-2 w-2 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)]"></span>
                <span class="text-xs font-bold tracking-wide text-slate-600 dark:text-slate-300 uppercase">Crawler Intelligence</span>
            </div>
            <h1 class="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1]">
                Website <span class="text-amber-500 dark:text-amber-400">Sitemap</span>
            </h1>
            <p class="text-lg md:text-xl text-slate-600 dark:text-slate-400 leading-relaxed font-light">
                Periksa ketersediaan sitemap.xml, pastikan robot mesin pencari dapat memetakan situs Anda, atau buat sitemap XML instan secara otomatis.
            </p>
        </div>

        <!-- Search Bar -->
        <div class="max-w-3xl mx-auto transform transition-all duration-500 hover:-translate-y-1">
            <form method="POST" use:enhance={() => { 
                loading = true; 
                return async ({ update }) => { 
                    await update({ reset: false }); 
                    loading = false; 
                } 
            }} class="relative group">
                <div class="absolute -inset-1 bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
                <div class="relative flex items-center bg-white/95 dark:bg-[#18181b]/90 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden shadow-xl dark:shadow-2xl transition-colors duration-500">
                    <div class="pl-6 text-slate-400">
                        <Search size={24} />
                    </div>
                    <input type="hidden" name="csrf" value={page.data.csrfToken} />
                    <input 
                        type="url" 
                        name="url" 
                        aria-label="Masukkan URL Website"
                        placeholder="https://example.com" 
                        required 
                        value={form?.url ?? ''}
                        class="block w-full bg-transparent border-0 py-6 px-4 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:ring-0 sm:text-lg outline-none font-light" 
                    />
                    <button 
                        type="submit" 
                        disabled={loading} 
                        class="m-2 flex-none rounded-xl bg-slate-900 dark:bg-white text-white dark:text-black px-8 md:px-10 py-4 text-base font-bold shadow-lg hover:bg-slate-800 dark:hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-[#18181b] focus:ring-slate-900 dark:focus:ring-white disabled:opacity-70 disabled:cursor-not-allowed transition-all hover:scale-[1.02] active:scale-[0.98]"
                    >
                        {#if loading}
                            <Loader2 class="inline-block animate-spin mr-2 w-5 h-5" />
                        {:else}
                            Analyze
                        {/if}
                    </button>
                </div>
            </form>
            
            {#if loading}
                <div class="flex items-center justify-center gap-3 mt-8 animate-pulse">
                    <div class="p-2 bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 rounded-full">
                        <Bot size={20} class="animate-bounce" />
                    </div>
                    <p class="text-sm text-amber-600 dark:text-amber-400/90 font-medium dark:font-light">
                        Menganalisa struktur URL dan memetakan sitemap...
                    </p>
                </div>
            {/if}
        </div>

        {#if form?.error}
            <div class="max-w-3xl mx-auto transform transition-all duration-500 animate-slide-up">
                <div class="p-6 md:p-8 rounded-2xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 backdrop-blur-md flex items-start shadow-xl dark:shadow-2xl">
                    <div class="p-3 bg-red-100 dark:bg-red-500/20 rounded-xl mr-5 text-red-500 dark:text-red-400 shadow-sm dark:shadow-inner"><AlertTriangle size={24} /></div>
                    <div class="space-y-3 mt-1">
                        <h3 class="font-bold text-lg text-red-700 dark:text-red-200 tracking-wide">{form.error}</h3>
                    </div>
                </div>
            </div>
        {/if}

        {#if form?.success}
            <div class="space-y-8 lg:space-y-12 animate-slide-up max-w-6xl mx-auto">
                
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-10">
                    
                    <!-- Crawlability Card -->
                    <div class="bg-white dark:bg-[#18181b]/80 border border-slate-200 dark:border-white/5 rounded-3xl p-6 lg:p-10 backdrop-blur-xl shadow-xl dark:shadow-2xl relative overflow-hidden group hover:-translate-y-1 transition-transform">
                        <div class="absolute top-0 right-0 w-40 h-40 {form.canBeCrawled ? 'bg-emerald-100 dark:bg-emerald-500/10' : 'bg-red-100 dark:bg-red-500/10'} rounded-full blur-[50px] transition-colors pointer-events-none"></div>
                        
                        <div class="flex items-start gap-6 relative z-10">
                            <div class="p-4 rounded-2xl {form.canBeCrawled ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20 shadow-inner' : 'bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-500/20 shadow-inner'}">
                                {#if form.canBeCrawled}
                                    <CheckCircle size={36} />
                                {:else}
                                    <ShieldAlert size={36} />
                                {/if}
                            </div>
                            <div class="pt-1">
                                <h3 class="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Indexability</h3>
                                <h4 class="text-2xl font-black text-slate-900 dark:text-white mb-3">
                                    {form.canBeCrawled ? 'Crawling Diizinkan' : 'Crawling Diblokir'}
                                </h4>
                                <p class="text-[15px] font-medium dark:font-light leading-relaxed {form.canBeCrawled ? 'text-emerald-700 dark:text-emerald-200/90' : 'text-red-700 dark:text-red-200/90'}">
                                    {form.crawlMessage}
                                </p>
                            </div>
                        </div>
                    </div>

                    <!-- Sitemap Status Card -->
                    <div class="bg-white dark:bg-[#18181b]/80 border border-slate-200 dark:border-white/5 rounded-3xl p-6 lg:p-10 backdrop-blur-xl shadow-xl dark:shadow-2xl relative overflow-hidden group hover:-translate-y-1 transition-transform">
                        <div class="absolute top-0 right-0 w-40 h-40 {form.sitemapExists ? 'bg-blue-100 dark:bg-blue-500/10' : 'bg-amber-100 dark:bg-amber-500/10'} rounded-full blur-[50px] transition-colors pointer-events-none"></div>
                        
                        <div class="flex items-start gap-6 relative z-10">
                            <div class="p-4 rounded-2xl {form.sitemapExists ? 'bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-500/20 shadow-inner' : 'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20 shadow-inner'}">
                                {#if form.sitemapExists}
                                    <CheckCircle size={36} />
                                {:else}
                                    <XCircle size={36} />
                                {/if}
                            </div>
                            <div class="pt-1">
                                <h3 class="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Sitemap Status</h3>
                                <h4 class="text-2xl font-black text-slate-900 dark:text-white mb-3">
                                    {form.sitemapExists ? 'Sitemap Tersedia' : 'Tidak Ditemukan'}
                                </h4>
                                <p class="text-[15px] font-medium dark:font-light leading-relaxed {form.sitemapExists ? 'text-blue-700 dark:text-blue-200/90' : 'text-amber-700 dark:text-amber-200/90'}">
                                    {#if form.sitemapExists}
                                        Website ini telah memiliki file Sitemap XML yang dapat diakses melalui <a href={form.existingSitemapUrl} target="_blank" class="font-bold underline decoration-2 underline-offset-2 hover:text-blue-500 transition-colors">{form.existingSitemapUrl}</a>.
                                    {:else}
                                        Website tidak memiliki sitemap di direktori utamanya, namun kami telah <b>merakitnya secara otomatis</b> untuk Anda.
                                    {/if}
                                </p>
                            </div>
                        </div>
                    </div>

                </div>

                <!-- Generated Sitemap Code Block -->
                {#if !form.sitemapExists && form.canBeCrawled && form.generatedSitemapXml}
                    <div class="bg-white dark:bg-[#18181b]/80 border border-slate-200 dark:border-white/5 rounded-3xl shadow-xl dark:shadow-2xl relative overflow-hidden backdrop-blur-xl">
                        
                        <!-- Mac-like Header -->
                        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-white/10 p-6 lg:px-10 lg:py-8 bg-slate-100/50 dark:bg-white/5">
                            <div class="flex items-center gap-6">
                                <div class="hidden sm:flex gap-2">
                                    <div class="w-3 h-3 rounded-full bg-red-400/80 shadow-inner"></div>
                                    <div class="w-3 h-3 rounded-full bg-amber-400/80 shadow-inner"></div>
                                    <div class="w-3 h-3 rounded-full bg-emerald-400/80 shadow-inner"></div>
                                </div>
                                <div>
                                    <div class="flex items-center gap-3">
                                        <FileCode2 size={20} class="text-amber-500 dark:text-amber-400" />
                                        <h2 class="text-xl font-black text-slate-900 dark:text-white tracking-wide">Generated sitemap.xml</h2>
                                    </div>
                                    <p class="text-xs text-slate-500 mt-2 font-medium">Berhasil memetakan <span class="font-bold text-slate-700 dark:text-slate-300 bg-slate-200 dark:bg-white/10 px-2 py-0.5 rounded-md mx-1">{form.mappedUrlCount} URL</span> internal.</p>
                                </div>
                            </div>
                            <button onclick={copyToClipboard} class="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-900 dark:bg-white/10 dark:hover:bg-white/20 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-md active:scale-95 group">
                                {#if copySuccess}
                                    <Check size={18} class="text-emerald-400" /> <span class="text-emerald-50">Tersalin!</span>
                                {:else}
                                    <Copy size={18} class="group-hover:scale-110 transition-transform" /> Salin Kode XML
                                {/if}
                            </button>
                        </div>
                        
                        <!-- Code Area -->
                        <div class="bg-[#0f172a] dark:bg-[#09090b] p-6 lg:p-10 max-h-[600px] overflow-y-auto custom-scrollbar relative">
                            <!-- Line numbers decorative background -->
                            <div class="absolute left-0 top-0 bottom-0 w-12 bg-white/5 border-r border-white/10 pointer-events-none hidden sm:block"></div>
                            
                            <pre class="text-[13px] text-emerald-400 dark:text-emerald-300 font-mono leading-relaxed pl-2 sm:pl-10"><code class="break-all">{form.generatedSitemapXml}</code></pre>
                        </div>
                        
                        <!-- Footer Guidance -->
                        <div class="p-6 lg:px-10 lg:py-8 bg-amber-50 dark:bg-amber-500/5 border-t border-amber-100 dark:border-amber-500/10 flex gap-4 items-start">
                            <div class="p-2 bg-amber-200 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400 rounded-lg mt-1"><AlertTriangle size={18} /></div>
                            <p class="text-[14px] font-medium dark:font-light text-amber-900 dark:text-amber-200/90 leading-relaxed">
                                <b>Langkah Selanjutnya:</b> Salin kode XML di atas, buat file baru dengan nama <code class="bg-white/50 dark:bg-black/40 px-2 py-0.5 rounded text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/20 font-bold mx-1">sitemap.xml</code>, <i>paste</i> isinya, lalu unggah ke folder utama direktori website Anda (root public folder). Setelah online, jangan lupa daftarkan ke Google Search Console.
                            </p>
                        </div>
                    </div>
                {/if}
            </div>
        {/if}
    </div>
</div>

{#if showNavWarning}
    <div class="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 transition-opacity duration-300">
        <div class="bg-white dark:bg-[#18181b] border border-slate-200 dark:border-white/10 rounded-3xl p-8 max-w-md w-full shadow-2xl relative transform transition-all scale-100 opacity-100">
            <div class="w-14 h-14 bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 rounded-full flex items-center justify-center mx-auto mb-5 shadow-inner">
                <AlertTriangle size={28} />
            </div>
            <h3 class="text-2xl font-black text-center text-slate-900 dark:text-white mb-3">Tinggalkan Halaman?</h3>
            <p class="text-slate-600 dark:text-slate-400 text-center text-[15px] font-medium dark:font-light leading-relaxed mb-8">
                Data sitemap yang dihasilkan akan hilang jika Anda berpindah halaman. Apakah Anda sudah menyimpan/menyalinnya?
            </p>
            <div class="flex flex-col-reverse sm:flex-row gap-3">
                <button onclick={() => showNavWarning = false} class="flex-1 py-3 px-4 rounded-xl font-bold text-slate-700 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 transition-colors">
                    Batal
                </button>
                <button onclick={confirmLeave} class="flex-1 py-3 px-4 rounded-xl font-bold text-white bg-amber-500 hover:bg-amber-600 dark:bg-amber-600 dark:hover:bg-amber-700 shadow-lg shadow-amber-500/30 transition-all active:scale-95">
                    Ya, Tinggalkan
                </button>
            </div>
        </div>
    </div>
{/if}

<style>
    .animate-gradient {
        background-size: 200% auto;
        animation: gradient 5s ease infinite;
    }

    @keyframes gradient {
        0% { background-position: 0% 50%; }
        50% { background-position: 100% 50%; }
        100% { background-position: 0% 50%; }
    }

    .animate-slide-up {
        animation: slideUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    @keyframes slideUp {
        0% { opacity: 0; transform: translateY(40px); }
        100% { opacity: 1; transform: translateY(0); }
    }

    .custom-scrollbar::-webkit-scrollbar {
        width: 10px;
        height: 10px;
    }
    .custom-scrollbar::-webkit-scrollbar-track {
        background: transparent;
    }
    .custom-scrollbar::-webkit-scrollbar-thumb {
        background: rgba(148, 163, 184, 0.2);
        border-radius: 10px;
        border: 2px solid transparent;
        background-clip: padding-box;
    }
    .dark .custom-scrollbar::-webkit-scrollbar-thumb {
        background: rgba(255, 255, 255, 0.1);
        border: 2px solid transparent;
        background-clip: padding-box;
    }
    .custom-scrollbar::-webkit-scrollbar-thumb:hover {
        background: rgba(148, 163, 184, 0.4);
    }
    .dark .custom-scrollbar::-webkit-scrollbar-thumb:hover {
        background: rgba(255, 255, 255, 0.2);
    }
</style>
