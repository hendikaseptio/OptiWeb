<script lang="ts">
    import { page } from '$app/state';
    import { enhance } from '$app/forms';
    import { beforeNavigate, goto } from '$app/navigation';
    import type { ActionData } from './$types';
    import { BarChart3, Clock, LayoutGrid, FileCode2, Image as ImageIcon, CheckCircle, XCircle, AlertTriangle, Loader2, Weight, HardDrive, FileWarning, Accessibility, EyeOff } from '@lucide/svelte';

    let { form }: { form: ActionData } = $props();
    let loading = $state(false);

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

    function formatMs(ms: number) {
        if (ms < 0) return '0ms';
        if (ms > 1000) return (ms / 1000).toFixed(2) + 's';
        return Math.round(ms) + 'ms';
    }

    function formatSize(bytes: number) {
        if (!bytes || bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    }
</script>

<svelte:head>
    <title>OptiWeb - Performance Insight</title>
    <meta name="description" content="Ukur performa website, waktu render, ukuran aset, dan evaluasi Mobile-First Indexing dengan simulasi Headless Browser." />
    <meta property="og:title" content="OptiWeb - Performance Insight" />
    <meta property="og:description" content="Ukur performa website, waktu render, ukuran aset, dan evaluasi Mobile-First Indexing dengan simulasi Headless Browser." />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="OptiWeb - Performance Insight" />
    <meta name="twitter:description" content="Ukur performa website, waktu render, ukuran aset, dan evaluasi Mobile-First Indexing dengan simulasi Headless Browser." />
    <link rel="canonical" href="https://optiweb.app/performance" />
</svelte:head>

<div class="min-h-screen bg-slate-50 dark:bg-[#09090b] text-slate-900 dark:text-slate-200 font-['Outfit'] relative overflow-hidden selection:bg-emerald-500/30 transition-colors duration-500">
    <div class="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-500/10 dark:bg-emerald-600/10 blur-[120px] pointer-events-none"></div>
    <div class="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-500/10 dark:bg-indigo-600/10 blur-[120px] pointer-events-none"></div>

    <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28 lg:py-32 space-y-12 lg:space-y-16">
        
        <div class="text-center space-y-6 max-w-3xl mx-auto">
            <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 backdrop-blur-md shadow-lg dark:shadow-2xl mb-4 transition-transform hover:scale-105 cursor-default">
                <span class="flex h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"></span>
                <span class="text-xs font-bold tracking-wide text-slate-600 dark:text-slate-300 uppercase">Real-time Metrics</span>
            </div>
            <h1 class="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1]">
                Website <span class="text-emerald-600 dark:text-emerald-400">Performance</span>
            </h1>
            <p class="text-lg md:text-xl text-slate-600 dark:text-slate-400 leading-relaxed font-light">
                Evaluasi komprehensif atas waktu muat, ukuran aset (gambar/skrip), dan kompleksitas DOM halaman Anda secara instan.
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
                <div class="absolute -inset-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-indigo-500 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
                <div class="relative flex items-center bg-white/95 dark:bg-[#18181b]/90 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden shadow-xl dark:shadow-2xl transition-colors duration-500">
                    <div class="pl-6 text-slate-400">
                        <BarChart3 size={24} />
                    </div>
                    <input type="hidden" name="csrf" value={page.data.csrfToken} />
                    <input 
                        type="url" 
                        name="url" 
                        aria-label="Masukkan URL Website"
                        placeholder="http://localhost:5173 atau https://example.com" 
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
                <p class="text-center mt-6 text-sm text-emerald-600 dark:text-emerald-400/80 animate-pulse font-medium dark:font-light">
                    Menganalisis halaman secara utuh (CSS, JS, Gambar, dan waktu muat)... Mohon tunggu sesaat.
                </p>
            {/if}
        </div>

        {#if form?.error}
            <div class="max-w-3xl mx-auto transform transition-all duration-500 animate-slide-up">
                <div class="p-6 md:p-8 rounded-2xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 backdrop-blur-md flex items-start shadow-xl dark:shadow-2xl">
                    <div class="p-3 bg-red-100 dark:bg-red-500/20 rounded-xl mr-5 text-red-500 dark:text-red-400 shadow-sm dark:shadow-inner"><AlertTriangle size={24} /></div>
                    <div class="space-y-3 mt-1">
                        <h3 class="font-bold text-lg text-red-700 dark:text-red-200 tracking-wide">{form.error}</h3>
                        {#if form?.detail}
                            <p class="text-sm text-red-600 dark:text-red-200/80 leading-relaxed bg-red-100/50 dark:bg-red-500/10 p-4 rounded-xl border border-red-200/50 dark:border-red-500/20 font-medium dark:font-light">
                                <span class="font-bold text-red-700 dark:text-red-300 flex items-center gap-2 mb-1"><AlertTriangle size={16} /> Penjelasan Kendala:</span> 
                                {form.detail}
                            </p>
                        {/if}
                    </div>
                </div>
            </div>
        {/if}

        {#if form?.success}
            <div class="space-y-8 lg:space-y-12 animate-slide-up">
                
                <!-- Metrics Grid -->
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
                    <div class="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur-xl shadow-xl dark:shadow-2xl relative overflow-hidden group hover:-translate-y-1 transition-transform">
                        <div class="absolute top-0 right-0 w-32 h-32 bg-emerald-100 dark:bg-emerald-500/10 rounded-full blur-[40px] group-hover:bg-emerald-200 dark:group-hover:bg-emerald-500/20 transition-colors"></div>
                        <div class="flex flex-col h-full relative z-10">
                            <div class="flex items-center gap-3 mb-6">
                                <div class="p-2.5 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-xl"><Clock size={20} /></div>
                                <h3 class="font-bold text-slate-500 dark:text-slate-400 text-sm uppercase tracking-wider">Load Time</h3>
                            </div>
                            <div class="mt-auto">
                                <p class="text-4xl lg:text-5xl font-black text-slate-900 dark:text-white">{formatMs(form.metrics.totalLoadTime)}</p>
                                <p class="text-sm text-slate-500 mt-2 font-medium">Network Idle Time</p>
                            </div>
                        </div>
                    </div>

                    <div class="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur-xl shadow-xl dark:shadow-2xl relative overflow-hidden group hover:-translate-y-1 transition-transform">
                        <div class="absolute top-0 right-0 w-32 h-32 bg-blue-100 dark:bg-blue-500/10 rounded-full blur-[40px] group-hover:bg-blue-200 dark:group-hover:bg-blue-500/20 transition-colors"></div>
                        <div class="flex flex-col h-full relative z-10">
                            <div class="flex items-center gap-3 mb-6">
                                <div class="p-2.5 bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 rounded-xl"><HardDrive size={20} /></div>
                                <h3 class="font-bold text-slate-500 dark:text-slate-400 text-sm uppercase tracking-wider">Page Size</h3>
                            </div>
                            <div class="mt-auto">
                                <p class="text-4xl lg:text-5xl font-black text-slate-900 dark:text-white">{formatSize(form.metrics.totalSize)}</p>
                                <p class="text-sm text-slate-500 mt-2 font-medium">Total Bytes Downloaded</p>
                            </div>
                        </div>
                    </div>

                    <div class="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur-xl shadow-xl dark:shadow-2xl relative overflow-hidden group hover:-translate-y-1 transition-transform">
                        <div class="absolute top-0 right-0 w-32 h-32 bg-purple-100 dark:bg-purple-500/10 rounded-full blur-[40px] group-hover:bg-purple-200 dark:group-hover:bg-purple-500/20 transition-colors"></div>
                        <div class="flex flex-col h-full relative z-10">
                            <div class="flex items-center gap-3 mb-6">
                                <div class="p-2.5 bg-purple-100 dark:bg-purple-500/20 text-purple-600 dark:text-purple-400 rounded-xl"><FileCode2 size={20} /></div>
                                <h3 class="font-bold text-slate-500 dark:text-slate-400 text-sm uppercase tracking-wider">DOM Size</h3>
                            </div>
                            <div class="mt-auto">
                                <p class="text-4xl lg:text-5xl font-black text-slate-900 dark:text-white">{form.metrics.domElementsCount}</p>
                                <p class="text-sm text-slate-500 mt-2 font-medium">HTML Elements Count</p>
                            </div>
                        </div>
                    </div>

                    <div class="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur-xl shadow-xl dark:shadow-2xl relative overflow-hidden group hover:-translate-y-1 transition-transform">
                        <div class="absolute top-0 right-0 w-32 h-32 bg-rose-100 dark:bg-rose-500/10 rounded-full blur-[40px] group-hover:bg-rose-200 dark:group-hover:bg-rose-500/20 transition-colors"></div>
                        <div class="flex flex-col h-full relative z-10">
                            <div class="flex items-center gap-3 mb-6">
                                <div class="p-2.5 bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 rounded-xl"><ImageIcon size={20} /></div>
                                <h3 class="font-bold text-slate-500 dark:text-slate-400 text-sm uppercase tracking-wider">Requests</h3>
                            </div>
                            <div class="mt-auto">
                                <p class="text-4xl lg:text-5xl font-black text-slate-900 dark:text-white">{form.metrics.resources.total.count}</p>
                                <p class="text-sm text-slate-500 mt-2 font-medium">Network Calls</p>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Analysis & Breakdown Area -->
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
                    
                    <!-- Recommendations -->
                    <div class="lg:col-span-7 space-y-6">
                        <div class="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-3xl p-6 lg:p-10 backdrop-blur-xl shadow-xl dark:shadow-2xl relative overflow-hidden h-full">
                            <div class="flex items-center gap-4 border-b border-slate-100 dark:border-white/10 pb-6 mb-8">
                                <div class="p-3 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-xl shadow-sm dark:shadow-inner"><CheckCircle size={24} /></div>
                                <h2 class="text-2xl font-black text-slate-900 dark:text-white tracking-wide">Performance Recommendations</h2>
                            </div>
                            
                            <div class="space-y-5">
                                {#each form.recommendations as rec}
                                    <div class="p-6 rounded-2xl border backdrop-blur-md transition-all duration-300 hover:shadow-xl
                                        {rec.type === 'error' ? 'bg-red-50 dark:bg-red-500/5 border-red-200 dark:border-red-500/20 hover:border-red-300 dark:hover:border-red-500/40' : 
                                         rec.type === 'warning' ? 'bg-amber-50 dark:bg-amber-500/5 border-amber-200 dark:border-amber-500/20 hover:border-amber-300 dark:hover:border-amber-500/40' : 
                                         'bg-emerald-50 dark:bg-emerald-500/5 border-emerald-200 dark:border-emerald-500/20 hover:border-emerald-300 dark:hover:border-emerald-500/40'}">
                                        
                                        <div class="flex items-start gap-5">
                                            <div class="mt-1">
                                                {#if rec.type === 'error'}
                                                    <XCircle size={28} class="text-red-500 dark:text-red-400 drop-shadow" />
                                                {:else if rec.type === 'warning'}
                                                    <AlertTriangle size={28} class="text-amber-500 dark:text-amber-400 drop-shadow" />
                                                {:else}
                                                    <CheckCircle size={28} class="text-emerald-500 dark:text-emerald-400 drop-shadow" />
                                                {/if}
                                            </div>
                                            <div>
                                                <h3 class="font-bold text-sm tracking-wide uppercase mb-2 
                                                    {rec.type === 'error' ? 'text-red-700 dark:text-red-400' : rec.type === 'warning' ? 'text-amber-700 dark:text-amber-400' : 'text-emerald-700 dark:text-emerald-400'}">
                                                    {rec.title}
                                                </h3>
                                                <p class="text-sm font-medium dark:font-light leading-relaxed 
                                                    {rec.type === 'error' ? 'text-red-800 dark:text-red-200/90' : rec.type === 'warning' ? 'text-amber-800 dark:text-amber-200/90' : 'text-emerald-800 dark:text-emerald-200/90'}">
                                                    {rec.message}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                {/each}
                                {#if form.recommendations.length === 0}
                                    <div class="p-10 text-center text-slate-500 font-medium">
                                        Semuanya terlihat sempurna, tidak ada rekomendasi kritis.
                                    </div>
                                {/if}
                            </div>
                        </div>
                    </div>

                    <!-- Resource Sizes Breakdown & Heaviest Assets -->
                    <div class="lg:col-span-5 space-y-8">
                        <div class="bg-white dark:bg-[#18181b]/80 border border-slate-200 dark:border-white/5 rounded-3xl p-6 lg:p-8 backdrop-blur-xl shadow-xl dark:shadow-2xl relative">
                            <div class="flex items-center gap-4 border-b border-slate-100 dark:border-white/10 pb-5 mb-6">
                                <div class="p-2.5 bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 rounded-xl shadow-sm dark:shadow-inner"><Weight size={20} /></div>
                                <h2 class="text-xl font-bold text-slate-900 dark:text-white tracking-wide">Resource Breakdown</h2>
                            </div>

                            <div class="space-y-6">
                                <!-- Images Breakdown -->
                                <div>
                                    <div class="flex justify-between items-end mb-2">
                                        <span class="text-sm font-semibold text-slate-600 dark:text-slate-300">Images ({form.metrics.resources.image.count}x)</span>
                                        <span class="text-sm font-black text-slate-900 dark:text-white">{formatSize(form.metrics.resources.image.size)}</span>
                                    </div>
                                    <div class="w-full bg-slate-100 dark:bg-white/5 rounded-full h-3.5 border border-slate-200 dark:border-white/10 overflow-hidden shadow-inner">
                                        <div class="bg-gradient-to-r from-pink-400 to-pink-600 h-3.5 rounded-full" style="width: {Math.min((form.metrics.resources.image.size / Math.max(form.metrics.totalSize, 1)) * 100, 100)}%"></div>
                                    </div>
                                </div>

                                <!-- Script Breakdown -->
                                <div>
                                    <div class="flex justify-between items-end mb-2">
                                        <span class="text-sm font-semibold text-slate-600 dark:text-slate-300">JavaScript ({form.metrics.resources.script.count}x)</span>
                                        <span class="text-sm font-black text-slate-900 dark:text-white">{formatSize(form.metrics.resources.script.size)}</span>
                                    </div>
                                    <div class="w-full bg-slate-100 dark:bg-white/5 rounded-full h-3.5 border border-slate-200 dark:border-white/10 overflow-hidden shadow-inner">
                                        <div class="bg-gradient-to-r from-yellow-400 to-yellow-600 h-3.5 rounded-full" style="width: {Math.min((form.metrics.resources.script.size / Math.max(form.metrics.totalSize, 1)) * 100, 100)}%"></div>
                                    </div>
                                </div>
                                
                                <!-- CSS Breakdown -->
                                <div>
                                    <div class="flex justify-between items-end mb-2">
                                        <span class="text-sm font-semibold text-slate-600 dark:text-slate-300">CSS ({form.metrics.resources.css.count}x)</span>
                                        <span class="text-sm font-black text-slate-900 dark:text-white">{formatSize(form.metrics.resources.css.size)}</span>
                                    </div>
                                    <div class="w-full bg-slate-100 dark:bg-white/5 rounded-full h-3.5 border border-slate-200 dark:border-white/10 overflow-hidden shadow-inner">
                                        <div class="bg-gradient-to-r from-blue-400 to-blue-600 h-3.5 rounded-full" style="width: {Math.min((form.metrics.resources.css.size / Math.max(form.metrics.totalSize, 1)) * 100, 100)}%"></div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Accessibility / Visibility Dashboard -->
                        <div class="bg-white dark:bg-[#18181b]/80 border border-slate-200 dark:border-white/5 rounded-3xl p-6 lg:p-8 backdrop-blur-xl shadow-xl dark:shadow-2xl relative">
                            <div class="flex items-center gap-4 border-b border-slate-100 dark:border-white/10 pb-5 mb-6">
                                <div class="p-2.5 bg-teal-100 dark:bg-teal-500/20 text-teal-600 dark:text-teal-400 rounded-xl shadow-sm dark:shadow-inner"><Accessibility size={20} /></div>
                                <h2 class="text-xl font-bold text-slate-900 dark:text-white tracking-wide">Accessibility & Visibility</h2>
                            </div>

                            <div class="space-y-4">
                                <!-- Lang Attribute -->
                                <div class="flex items-center justify-between p-4 rounded-xl border {form.metrics.a11yMetrics.lang ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20' : 'bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/20'}">
                                    <span class="text-sm font-semibold text-slate-700 dark:text-slate-300">HTML Language (lang)</span>
                                    <span class="text-sm font-bold {form.metrics.a11yMetrics.lang ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}">
                                        {form.metrics.a11yMetrics.lang ? `✓ Valid (${form.metrics.a11yMetrics.lang})` : '✗ Missing'}
                                    </span>
                                </div>

                                <!-- Alt Text -->
                                <div class="p-4 rounded-xl border {form.metrics.a11yMetrics.imagesWithoutAlt === 0 ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20' : 'bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/20'}">
                                    <div class="flex items-center justify-between">
                                        <div class="flex items-center gap-2">
                                            <ImageIcon size={16} class="text-slate-500" />
                                            <span class="text-sm font-semibold text-slate-700 dark:text-slate-300">Images without Alt</span>
                                        </div>
                                        <span class="text-sm font-bold {form.metrics.a11yMetrics.imagesWithoutAlt === 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}">
                                            {form.metrics.a11yMetrics.imagesWithoutAlt} / {form.metrics.a11yMetrics.totalImages}
                                        </span>
                                    </div>
                                    {#if form.metrics.a11yMetrics.imagesWithoutAltDetails?.length > 0}
                                        <div class="mt-4 space-y-2">
                                            <p class="text-[11px] font-bold text-red-600 dark:text-red-400 uppercase tracking-widest">Source Code Bermasalah:</p>
                                            {#each form.metrics.a11yMetrics.imagesWithoutAltDetails as detail}
                                                <div class="bg-white/80 dark:bg-black/40 p-2.5 rounded-lg border border-red-200/50 dark:border-red-500/20 overflow-x-auto custom-scrollbar">
                                                    <code class="text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap font-mono">{detail}</code>
                                                </div>
                                            {/each}
                                        </div>
                                    {/if}
                                </div>

                                <!-- Buttons / Links Label -->
                                <div class="p-4 rounded-xl border {form.metrics.a11yMetrics.inaccessibleButtons === 0 ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20' : 'bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/20'}">
                                    <div class="flex items-center justify-between">
                                        <div class="flex items-center gap-2">
                                            <EyeOff size={16} class="text-slate-500" />
                                            <span class="text-sm font-semibold text-slate-700 dark:text-slate-300">Unlabeled Buttons</span>
                                        </div>
                                        <span class="text-sm font-bold {form.metrics.a11yMetrics.inaccessibleButtons === 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}">
                                            {form.metrics.a11yMetrics.inaccessibleButtons} / {form.metrics.a11yMetrics.totalButtonsAndLinks}
                                        </span>
                                    </div>
                                    {#if form.metrics.a11yMetrics.inaccessibleButtonsDetails?.length > 0}
                                        <div class="mt-4 space-y-2">
                                            <p class="text-[11px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-widest">Source Code Bermasalah:</p>
                                            {#each form.metrics.a11yMetrics.inaccessibleButtonsDetails as detail}
                                                <div class="bg-white/80 dark:bg-black/40 p-2.5 rounded-lg border border-amber-200/50 dark:border-amber-500/20 overflow-x-auto custom-scrollbar">
                                                    <code class="text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap font-mono">{detail}</code>
                                                </div>
                                            {/each}
                                        </div>
                                    {/if}
                                </div>
                            </div>
                        </div>
                        
                        <!-- Mobile Responsiveness Dashboard -->
                        <div class="bg-white dark:bg-[#18181b]/80 border border-slate-200 dark:border-white/5 rounded-3xl p-6 lg:p-8 backdrop-blur-xl shadow-xl dark:shadow-2xl relative">
                            <div class="flex items-center gap-4 border-b border-slate-100 dark:border-white/10 pb-5 mb-6">
                                <div class="p-2.5 bg-orange-100 dark:bg-orange-500/20 text-orange-600 dark:text-orange-400 rounded-xl shadow-sm dark:shadow-inner">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-smartphone"><rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/></svg>
                                </div>
                                <h2 class="text-xl font-bold text-slate-900 dark:text-white tracking-wide">Mobile Responsiveness</h2>
                            </div>

                            <div class="space-y-4">
                                <!-- Viewport Meta -->
                                <div class="flex items-center justify-between p-4 rounded-xl border {form.metrics.a11yMetrics.mobile.hasViewportMeta && form.metrics.a11yMetrics.mobile.viewportContent.includes('width=device-width') ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20' : 'bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/20'}">
                                    <span class="text-sm font-semibold text-slate-700 dark:text-slate-300">Viewport Meta Tag</span>
                                    <span class="text-sm font-bold {form.metrics.a11yMetrics.mobile.hasViewportMeta && form.metrics.a11yMetrics.mobile.viewportContent.includes('width=device-width') ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}">
                                        {form.metrics.a11yMetrics.mobile.hasViewportMeta ? (form.metrics.a11yMetrics.mobile.viewportContent.includes('width=device-width') ? '✓ Valid' : '⚠ Kurang Ideal') : '✗ Missing'}
                                    </span>
                                </div>

                                <!-- Horizontal Scroll -->
                                <div class="p-4 rounded-xl border {!form.metrics.a11yMetrics.mobile.hasHorizontalScroll ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20' : 'bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/20'}">
                                    <div class="flex items-center justify-between">
                                        <div class="flex items-center gap-2">
                                            <span class="text-sm font-semibold text-slate-700 dark:text-slate-300">Horizontal Scroll (Meluap)</span>
                                        </div>
                                        <span class="text-sm font-bold {!form.metrics.a11yMetrics.mobile.hasHorizontalScroll ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}">
                                            {!form.metrics.a11yMetrics.mobile.hasHorizontalScroll ? '✓ Aman' : '✗ Ditemukan (Error)'}
                                        </span>
                                    </div>
                                    {#if form.metrics.a11yMetrics.mobile.hasHorizontalScroll}
                                        <div class="mt-3">
                                            <p class="text-[13px] font-medium text-red-600 dark:text-red-400 bg-red-100/50 dark:bg-red-500/10 p-3 rounded-lg border border-red-200/50 dark:border-red-500/20 leading-relaxed">
                                                Konten meluap melebihi batas layar HP 390px (Lebar terdeteksi: {form.metrics.a11yMetrics.mobile.scrollWidth}px).
                                            </p>
                                        </div>
                                    {/if}
                                </div>
                            </div>
                        </div>
                        
                        <!-- Heaviest Assets List -->
                        <div class="bg-white dark:bg-[#18181b]/80 border border-slate-200 dark:border-white/5 rounded-3xl p-6 lg:p-8 backdrop-blur-xl shadow-xl dark:shadow-2xl relative">
                            <div class="flex items-center gap-4 border-b border-slate-100 dark:border-white/10 pb-5 mb-5">
                                <div class="p-2.5 bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400 rounded-xl shadow-sm dark:shadow-inner"><FileWarning size={20} /></div>
                                <h2 class="text-xl font-bold text-slate-900 dark:text-white tracking-wide">Heaviest Assets</h2>
                            </div>
                            <p class="text-[13px] text-slate-500 dark:text-slate-400 font-medium dark:font-light mb-5 leading-relaxed">
                                Berikut ini adalah resource dengan ukuran paling besar yang dimuat oleh website Anda. Pertimbangkan untuk memampatkannya.
                            </p>
                            <ul class="space-y-3">
                                {#each form.metrics.topHeaviest as asset}
                                    <li class="bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/5 rounded-2xl p-4 flex items-center justify-between gap-4 transition-colors hover:bg-slate-100 dark:hover:bg-white/5">
                                        <div class="flex-1 min-w-0">
                                            <p class="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate" title={asset.url}>
                                                {new URL(asset.url).pathname.split('/').pop() || asset.url}
                                            </p>
                                            <p class="text-xs text-slate-500 font-mono mt-1 font-bold uppercase tracking-widest">{asset.type}</p>
                                        </div>
                                        <div class="text-right flex-none">
                                            <span class="text-sm font-black text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-500/10 px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-500/20 shadow-sm">
                                                {formatSize(asset.size)}
                                            </span>
                                        </div>
                                    </li>
                                {/each}
                                {#if form.metrics.topHeaviest.length === 0}
                                    <li class="p-6 text-center text-sm font-medium text-slate-500">
                                        Tidak ada aset berukuran besar (di atas 10KB).
                                    </li>
                                {/if}
                            </ul>
                        </div>

                    </div>
                </div>
            </div>
        {/if}
    </div>
</div>

{#if showNavWarning}
    <div class="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 transition-opacity duration-300">
        <div class="bg-white dark:bg-[#18181b] border border-slate-200 dark:border-white/10 rounded-3xl p-8 max-w-md w-full shadow-2xl relative transform transition-all scale-100 opacity-100">
            <div class="w-14 h-14 bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400 rounded-full flex items-center justify-center mx-auto mb-5 shadow-inner">
                <AlertTriangle size={28} />
            </div>
            <h3 class="text-2xl font-black text-center text-slate-900 dark:text-white mb-3">Tinggalkan Halaman?</h3>
            <p class="text-slate-600 dark:text-slate-400 text-center text-[15px] font-medium dark:font-light leading-relaxed mb-8">
                Hasil laporan performa dan aksesibilitas saat ini akan hilang jika Anda berpindah halaman. Lanjutkan?
            </p>
            <div class="flex flex-col-reverse sm:flex-row gap-3">
                <button onclick={() => showNavWarning = false} class="flex-1 py-3 px-4 rounded-xl font-bold text-slate-700 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 transition-colors">
                    Batal
                </button>
                <button onclick={confirmLeave} class="flex-1 py-3 px-4 rounded-xl font-bold text-white bg-red-500 hover:bg-red-600 dark:bg-red-600 dark:hover:bg-red-700 shadow-lg shadow-red-500/30 transition-all active:scale-95">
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
</style>
