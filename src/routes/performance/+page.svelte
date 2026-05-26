<script lang="ts">
    import { enhance } from '$app/forms';
    import type { ActionData } from './$types';
    import { BarChart3, Clock, LayoutGrid, FileCode2, Image as ImageIcon, CheckCircle, XCircle, AlertTriangle, Loader2, Weight, HardDrive, FileWarning } from '@lucide/svelte';

    let { form }: { form: ActionData } = $props();
    let loading = $state(false);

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
    <title>SvelteSEO - Performance Insight</title>
</svelte:head>

<div class="min-h-screen bg-[#09090b] text-slate-200 font-['Outfit'] relative overflow-hidden selection:bg-emerald-500/30">
    <div class="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-600/10 blur-[120px] pointer-events-none"></div>
    <div class="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-600/10 blur-[120px] pointer-events-none"></div>

    <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28 lg:py-32 space-y-16">
        
        <div class="text-center space-y-6 max-w-3xl mx-auto">
            <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md shadow-2xl mb-4 transition-transform hover:scale-105 cursor-default">
                <span class="flex h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"></span>
                <span class="text-xs font-medium tracking-wide text-slate-300 uppercase">Real-time Metrics</span>
            </div>
            <h1 class="text-5xl md:text-7xl font-extrabold tracking-tight text-white leading-[1.1]">
                Website <span class="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-400 to-indigo-400 animate-gradient pb-2 inline-block">Performance</span>
            </h1>
            <p class="text-lg md:text-xl text-slate-400 leading-relaxed font-light">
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
                <div class="relative flex items-center bg-[#18181b]/90 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
                    <div class="pl-6 text-slate-400">
                        <BarChart3 size={24} />
                    </div>
                    <input 
                        type="url" 
                        name="url" 
                        placeholder="http://localhost:5173 atau https://example.com" 
                        required 
                        value={form?.url ?? ''}
                        class="block w-full bg-transparent border-0 py-6 px-4 text-white placeholder:text-slate-500 focus:ring-0 sm:text-lg outline-none font-light" 
                    />
                    <button 
                        type="submit" 
                        disabled={loading} 
                        class="m-2 flex-none rounded-xl bg-white text-black px-10 py-4 text-base font-bold shadow-lg hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#18181b] focus:ring-white disabled:opacity-70 disabled:cursor-not-allowed transition-all hover:scale-[1.02] active:scale-[0.98]"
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
                <p class="text-center mt-6 text-sm text-emerald-400/80 animate-pulse font-light">
                    Menganalisis halaman secara utuh (CSS, JS, Gambar, dan waktu muat)... Mohon tunggu sesaat.
                </p>
            {/if}
        </div>

        {#if form?.error}
            <div class="max-w-3xl mx-auto transform transition-all duration-500 animate-slide-up">
                <div class="p-6 rounded-2xl bg-red-500/10 border border-red-500/20 backdrop-blur-md flex items-start shadow-2xl">
                    <div class="p-3 bg-red-500/20 rounded-xl mr-5 text-red-400 shadow-inner"><AlertTriangle size={24} /></div>
                    <div class="space-y-2 mt-1">
                        <h3 class="font-bold text-lg text-red-200 tracking-wide">{form.error}</h3>
                        {#if form?.detail}
                            <p class="text-sm text-red-200/80 leading-relaxed bg-red-500/10 p-4 rounded-xl border border-red-500/20 mt-3 font-light">
                                <span class="font-semibold text-red-300 block mb-1">💡 Penjelasan Kendala:</span> 
                                {form.detail}
                            </p>
                        {/if}
                    </div>
                </div>
            </div>
        {/if}

        {#if form?.success}
            <div class="space-y-8 animate-slide-up">
                
                <!-- Metrics Grid -->
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div class="bg-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-xl shadow-2xl relative overflow-hidden group hover:-translate-y-1 transition-transform">
                        <div class="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-[40px] group-hover:bg-emerald-500/20 transition-colors"></div>
                        <div class="flex flex-col h-full relative z-10">
                            <div class="flex items-center gap-3 mb-4">
                                <div class="p-2.5 bg-emerald-500/20 text-emerald-400 rounded-xl"><Clock size={20} /></div>
                                <h3 class="font-semibold text-slate-400 text-sm uppercase tracking-wider">Load Time</h3>
                            </div>
                            <div class="mt-auto">
                                <p class="text-4xl font-extrabold text-white">{formatMs(form.metrics.totalLoadTime)}</p>
                                <p class="text-xs text-slate-500 mt-2 font-medium">Network Idle Time</p>
                            </div>
                        </div>
                    </div>

                    <div class="bg-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-xl shadow-2xl relative overflow-hidden group hover:-translate-y-1 transition-transform">
                        <div class="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-[40px] group-hover:bg-blue-500/20 transition-colors"></div>
                        <div class="flex flex-col h-full relative z-10">
                            <div class="flex items-center gap-3 mb-4">
                                <div class="p-2.5 bg-blue-500/20 text-blue-400 rounded-xl"><HardDrive size={20} /></div>
                                <h3 class="font-semibold text-slate-400 text-sm uppercase tracking-wider">Page Size</h3>
                            </div>
                            <div class="mt-auto">
                                <p class="text-4xl font-extrabold text-white">{formatSize(form.metrics.totalSize)}</p>
                                <p class="text-xs text-slate-500 mt-2 font-medium">Total Bytes Downloaded</p>
                            </div>
                        </div>
                    </div>

                    <div class="bg-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-xl shadow-2xl relative overflow-hidden group hover:-translate-y-1 transition-transform">
                        <div class="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-[40px] group-hover:bg-purple-500/20 transition-colors"></div>
                        <div class="flex flex-col h-full relative z-10">
                            <div class="flex items-center gap-3 mb-4">
                                <div class="p-2.5 bg-purple-500/20 text-purple-400 rounded-xl"><FileCode2 size={20} /></div>
                                <h3 class="font-semibold text-slate-400 text-sm uppercase tracking-wider">DOM Size</h3>
                            </div>
                            <div class="mt-auto">
                                <p class="text-4xl font-extrabold text-white">{form.metrics.domElementsCount}</p>
                                <p class="text-xs text-slate-500 mt-2 font-medium">HTML Elements Count</p>
                            </div>
                        </div>
                    </div>

                    <div class="bg-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-xl shadow-2xl relative overflow-hidden group hover:-translate-y-1 transition-transform">
                        <div class="absolute top-0 right-0 w-32 h-32 bg-rose-500/10 rounded-full blur-[40px] group-hover:bg-rose-500/20 transition-colors"></div>
                        <div class="flex flex-col h-full relative z-10">
                            <div class="flex items-center gap-3 mb-4">
                                <div class="p-2.5 bg-rose-500/20 text-rose-400 rounded-xl"><ImageIcon size={20} /></div>
                                <h3 class="font-semibold text-slate-400 text-sm uppercase tracking-wider">Requests</h3>
                            </div>
                            <div class="mt-auto">
                                <p class="text-4xl font-extrabold text-white">{form.metrics.resources.total.count}</p>
                                <p class="text-xs text-slate-500 mt-2 font-medium">Network Calls</p>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Analysis & Breakdown Area -->
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    
                    <!-- Recommendations -->
                    <div class="lg:col-span-7 space-y-6">
                        <div class="bg-white/5 border border-white/10 rounded-3xl p-6 lg:p-8 backdrop-blur-xl shadow-2xl relative overflow-hidden h-full">
                            <div class="flex items-center gap-4 border-b border-white/10 pb-5 mb-6">
                                <div class="p-2.5 bg-emerald-500/20 text-emerald-400 rounded-xl shadow-inner"><CheckCircle size={20} /></div>
                                <h2 class="text-2xl font-bold text-white tracking-wide">Performance Recommendations</h2>
                            </div>
                            
                            <div class="space-y-4">
                                {#each form.recommendations as rec}
                                    <div class="p-5 rounded-2xl border backdrop-blur-md transition-all duration-300 hover:shadow-xl
                                        {rec.type === 'error' ? 'bg-red-500/5 border-red-500/20 hover:border-red-500/40' : 
                                         rec.type === 'warning' ? 'bg-amber-500/5 border-amber-500/20 hover:border-amber-500/40' : 
                                         'bg-emerald-500/5 border-emerald-500/20 hover:border-emerald-500/40'}">
                                        
                                        <div class="flex items-start gap-4">
                                            <div class="mt-0.5">
                                                {#if rec.type === 'error'}
                                                    <XCircle size={24} class="text-red-400 drop-shadow" />
                                                {:else if rec.type === 'warning'}
                                                    <AlertTriangle size={24} class="text-amber-400 drop-shadow" />
                                                {:else}
                                                    <CheckCircle size={24} class="text-emerald-400 drop-shadow" />
                                                {/if}
                                            </div>
                                            <div>
                                                <h3 class="font-bold text-[14px] tracking-wide uppercase mb-1 
                                                    {rec.type === 'error' ? 'text-red-400' : rec.type === 'warning' ? 'text-amber-400' : 'text-emerald-400'}">
                                                    {rec.title}
                                                </h3>
                                                <p class="text-[14px] font-light leading-relaxed 
                                                    {rec.type === 'error' ? 'text-red-200/90' : rec.type === 'warning' ? 'text-amber-200/90' : 'text-emerald-200/90'}">
                                                    {rec.message}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                {/each}
                                {#if form.recommendations.length === 0}
                                    <div class="p-10 text-center text-slate-500 font-light">
                                        Semuanya terlihat sempurna, tidak ada rekomendasi kritis.
                                    </div>
                                {/if}
                            </div>
                        </div>
                    </div>

                    <!-- Resource Sizes Breakdown & Heaviest Assets -->
                    <div class="lg:col-span-5 space-y-8">
                        <div class="bg-[#18181b]/80 border border-white/5 rounded-3xl p-6 lg:p-8 backdrop-blur-xl shadow-2xl relative">
                            <div class="flex items-center gap-4 border-b border-white/10 pb-5 mb-6">
                                <div class="p-2.5 bg-indigo-500/20 text-indigo-400 rounded-xl shadow-inner"><Weight size={20} /></div>
                                <h2 class="text-2xl font-bold text-white tracking-wide">Resource Breakdown</h2>
                            </div>

                            <div class="space-y-6">
                                <!-- Images Breakdown -->
                                <div>
                                    <div class="flex justify-between items-end mb-2">
                                        <span class="text-sm font-medium text-slate-300">Images ({form.metrics.resources.image.count}x)</span>
                                        <span class="text-sm font-bold text-white">{formatSize(form.metrics.resources.image.size)}</span>
                                    </div>
                                    <div class="w-full bg-white/5 rounded-full h-3 border border-white/10 overflow-hidden">
                                        <div class="bg-gradient-to-r from-pink-400 to-pink-600 h-3 rounded-full" style="width: {Math.min((form.metrics.resources.image.size / Math.max(form.metrics.totalSize, 1)) * 100, 100)}%"></div>
                                    </div>
                                </div>

                                <!-- Script Breakdown -->
                                <div>
                                    <div class="flex justify-between items-end mb-2">
                                        <span class="text-sm font-medium text-slate-300">JavaScript ({form.metrics.resources.script.count}x)</span>
                                        <span class="text-sm font-bold text-white">{formatSize(form.metrics.resources.script.size)}</span>
                                    </div>
                                    <div class="w-full bg-white/5 rounded-full h-3 border border-white/10 overflow-hidden">
                                        <div class="bg-gradient-to-r from-yellow-400 to-yellow-600 h-3 rounded-full" style="width: {Math.min((form.metrics.resources.script.size / Math.max(form.metrics.totalSize, 1)) * 100, 100)}%"></div>
                                    </div>
                                </div>
                                
                                <!-- CSS Breakdown -->
                                <div>
                                    <div class="flex justify-between items-end mb-2">
                                        <span class="text-sm font-medium text-slate-300">CSS ({form.metrics.resources.css.count}x)</span>
                                        <span class="text-sm font-bold text-white">{formatSize(form.metrics.resources.css.size)}</span>
                                    </div>
                                    <div class="w-full bg-white/5 rounded-full h-3 border border-white/10 overflow-hidden">
                                        <div class="bg-gradient-to-r from-blue-400 to-blue-600 h-3 rounded-full" style="width: {Math.min((form.metrics.resources.css.size / Math.max(form.metrics.totalSize, 1)) * 100, 100)}%"></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <!-- Heaviest Assets List -->
                        <div class="bg-[#18181b]/80 border border-white/5 rounded-3xl p-6 lg:p-8 backdrop-blur-xl shadow-2xl relative">
                            <div class="flex items-center gap-4 border-b border-white/10 pb-5 mb-4">
                                <div class="p-2.5 bg-red-500/20 text-red-400 rounded-xl shadow-inner"><FileWarning size={20} /></div>
                                <h2 class="text-lg font-bold text-white tracking-wide">Heaviest Assets</h2>
                            </div>
                            <p class="text-xs text-slate-400 font-light mb-4 leading-relaxed">
                                Berikut ini adalah resource (file) dengan ukuran paling besar yang dimuat oleh website Anda. Pertimbangkan untuk memampatkan (compress) file-file ini.
                            </p>
                            <ul class="space-y-3">
                                {#each form.metrics.topHeaviest as asset}
                                    <li class="bg-black/40 border border-white/5 rounded-xl p-4 flex items-center justify-between gap-4">
                                        <div class="flex-1 min-w-0">
                                            <p class="text-sm font-medium text-slate-200 truncate" title={asset.url}>
                                                {new URL(asset.url).pathname.split('/').pop() || asset.url}
                                            </p>
                                            <p class="text-[11px] text-slate-500 font-mono mt-1 uppercase tracking-widest">{asset.type}</p>
                                        </div>
                                        <div class="text-right flex-none">
                                            <span class="text-sm font-bold text-red-400 bg-red-500/10 px-2 py-1 rounded-md border border-red-500/20">
                                                {formatSize(asset.size)}
                                            </span>
                                        </div>
                                    </li>
                                {/each}
                                {#if form.metrics.topHeaviest.length === 0}
                                    <li class="p-4 text-center text-sm text-slate-500">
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
