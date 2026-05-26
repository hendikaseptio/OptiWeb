<script lang="ts">
    import { enhance } from '$app/forms';
    import type { ActionData } from './$types';
    import { Map, Loader2, AlertTriangle, CheckCircle, XCircle, FileCode2, Copy, ShieldAlert, Check } from '@lucide/svelte';

    let { form }: { form: ActionData } = $props();
    let loading = $state(false);
    let copySuccess = $state(false);

    function copyToClipboard() {
        if (form?.generatedSitemapXml) {
            navigator.clipboard.writeText(form.generatedSitemapXml);
            copySuccess = true;
            setTimeout(() => copySuccess = false, 2000);
        }
    }
</script>

<svelte:head>
    <title>SvelteSEO - Sitemap & Crawler Tool</title>
</svelte:head>

<div class="min-h-screen bg-slate-50 dark:bg-[#09090b] text-slate-900 dark:text-slate-200 font-['Outfit'] relative overflow-hidden selection:bg-amber-500/30 transition-colors duration-500">
    <div class="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-amber-500/10 dark:bg-amber-600/10 blur-[120px] pointer-events-none"></div>
    <div class="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-rose-500/10 dark:bg-rose-600/10 blur-[120px] pointer-events-none"></div>

    <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28 lg:py-32 space-y-12 lg:space-y-16">
        
        <div class="text-center space-y-6 max-w-3xl mx-auto">
            <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 backdrop-blur-md shadow-lg dark:shadow-2xl mb-4 transition-transform hover:scale-105 cursor-default">
                <span class="flex h-2 w-2 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)]"></span>
                <span class="text-xs font-bold tracking-wide text-slate-600 dark:text-slate-300 uppercase">Crawler Intelligence</span>
            </div>
            <h1 class="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1]">
                Website <span class="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 dark:from-amber-400 dark:via-orange-400 dark:to-rose-400 animate-gradient pb-2 inline-block">Sitemap</span>
            </h1>
            <p class="text-lg md:text-xl text-slate-600 dark:text-slate-400 leading-relaxed font-light">
                Periksa ketersediaan sitemap.xml, pastikan robot mesin pencari dapat memetakan situs Anda, atau buat sitemap XML instan secara otomatis.
            </p>
        </div>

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
                        <Map size={24} />
                    </div>
                    <input 
                        type="url" 
                        name="url" 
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
                <p class="text-center mt-6 text-sm text-amber-600 dark:text-amber-400/80 animate-pulse font-medium dark:font-light">
                    Memeriksa robots.txt dan mencoba memetakan rute website Anda...
                </p>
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
            <div class="space-y-8 lg:space-y-12 animate-slide-up max-w-5xl mx-auto">
                
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                    
                    <!-- Crawlability Card -->
                    <div class="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur-xl shadow-xl dark:shadow-2xl relative overflow-hidden group hover:-translate-y-1 transition-transform">
                        <div class="flex items-start gap-5">
                            <div class="mt-1">
                                {#if form.canBeCrawled}
                                    <CheckCircle size={32} class="text-emerald-500 dark:text-emerald-400 drop-shadow" />
                                {:else}
                                    <ShieldAlert size={32} class="text-red-500 dark:text-red-400 drop-shadow" />
                                {/if}
                            </div>
                            <div>
                                <h3 class="text-[12px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1">Indexability</h3>
                                <h4 class="text-xl font-black text-slate-900 dark:text-white mb-2">
                                    {form.canBeCrawled ? 'Crawling Diizinkan' : 'Crawling Diblokir'}
                                </h4>
                                <p class="text-sm font-medium dark:font-light leading-relaxed {form.canBeCrawled ? 'text-emerald-700 dark:text-emerald-200/90' : 'text-red-700 dark:text-red-200/90'}">
                                    {form.crawlMessage}
                                </p>
                            </div>
                        </div>
                    </div>

                    <!-- Sitemap Status Card -->
                    <div class="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur-xl shadow-xl dark:shadow-2xl relative overflow-hidden group hover:-translate-y-1 transition-transform">
                        <div class="flex items-start gap-5">
                            <div class="mt-1">
                                {#if form.sitemapExists}
                                    <CheckCircle size={32} class="text-blue-500 dark:text-blue-400 drop-shadow" />
                                {:else}
                                    <XCircle size={32} class="text-amber-500 dark:text-amber-400 drop-shadow" />
                                {/if}
                            </div>
                            <div>
                                <h3 class="text-[12px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1">Sitemap Status</h3>
                                <h4 class="text-xl font-black text-slate-900 dark:text-white mb-2">
                                    {form.sitemapExists ? 'Sitemap Tersedia' : 'Sitemap Tidak Ditemukan'}
                                </h4>
                                <p class="text-sm font-medium dark:font-light leading-relaxed {form.sitemapExists ? 'text-blue-700 dark:text-blue-200/90' : 'text-amber-700 dark:text-amber-200/90'}">
                                    {#if form.sitemapExists}
                                        Website ini telah memiliki file Sitemap XML yang dapat diakses melalui <a href={form.existingSitemapUrl} target="_blank" class="font-bold underline decoration-2 underline-offset-2">{form.existingSitemapUrl}</a>.
                                    {:else}
                                        Website tidak memiliki sitemap.xml di direktori utama, namun jangan khawatir, kami telah <b>membangunnya (generate)</b> untuk Anda secara otomatis di bawah ini.
                                    {/if}
                                </p>
                            </div>
                        </div>
                    </div>

                </div>

                <!-- Generated Sitemap Code Block -->
                {#if !form.sitemapExists && form.canBeCrawled && form.generatedSitemapXml}
                    <div class="bg-white dark:bg-[#18181b]/80 border border-slate-200 dark:border-white/5 rounded-3xl shadow-xl dark:shadow-2xl relative overflow-hidden backdrop-blur-xl">
                        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-white/10 p-6 lg:px-8 lg:py-6">
                            <div class="flex items-center gap-4">
                                <div class="p-2.5 bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 rounded-xl shadow-sm dark:shadow-inner"><FileCode2 size={24} /></div>
                                <div>
                                    <h2 class="text-xl font-black text-slate-900 dark:text-white tracking-wide">Generated Sitemap.xml</h2>
                                    <p class="text-xs text-slate-500 mt-1 font-medium">Berhasil memetakan {form.mappedUrlCount} URL internal.</p>
                                </div>
                            </div>
                            <button onclick={copyToClipboard} class="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/20 text-slate-700 dark:text-white px-4 py-2 rounded-xl text-sm font-bold transition-colors">
                                {#if copySuccess}
                                    <Check size={16} class="text-emerald-500" /> Tersalin!
                                {:else}
                                    <Copy size={16} /> Salin Kode XML
                                {/if}
                            </button>
                        </div>
                        
                        <div class="bg-slate-900 dark:bg-black/60 p-6 lg:p-8 max-h-[500px] overflow-y-auto custom-scrollbar">
                            <pre class="text-[13px] text-green-400 dark:text-green-300 font-mono leading-relaxed"><code class="break-all">{form.generatedSitemapXml}</code></pre>
                        </div>
                        
                        <div class="p-6 lg:px-8 lg:py-6 bg-slate-50 dark:bg-white/5 border-t border-slate-200 dark:border-white/10">
                            <p class="text-sm font-medium dark:font-light text-slate-600 dark:text-slate-300">
                                💡 <b>Langkah Selanjutnya:</b> Salin kode XML di atas, simpan dengan nama <code>sitemap.xml</code>, dan unggah ke folder utama direktori website Anda (root public folder). Setelah itu daftarkan ke Google Search Console.
                            </p>
                        </div>
                    </div>
                {/if}
            </div>
        {/if}
    </div>
</div>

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
        width: 8px;
        height: 8px;
    }
    .custom-scrollbar::-webkit-scrollbar-track {
        background: transparent;
    }
    .custom-scrollbar::-webkit-scrollbar-thumb {
        background: rgba(156, 163, 175, 0.3);
        border-radius: 10px;
    }
    .dark .custom-scrollbar::-webkit-scrollbar-thumb {
        background: rgba(255, 255, 255, 0.1);
    }
    .custom-scrollbar::-webkit-scrollbar-thumb:hover {
        background: rgba(156, 163, 175, 0.5);
    }
    .dark .custom-scrollbar::-webkit-scrollbar-thumb:hover {
        background: rgba(255, 255, 255, 0.2);
    }
</style>
