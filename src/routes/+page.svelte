<script lang="ts">
    import { page } from '$app/state';
    import { enhance } from '$app/forms';
    import { beforeNavigate, goto } from '$app/navigation';
    import type { ActionData } from './$types';
    import { Smartphone, Lightbulb, Search, AlertTriangle, CheckCircle, XCircle, ImageOff, Loader2 } from '@lucide/svelte';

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
</script>

<svelte:head>
    <title>OptiWeb - Premium Open Graph Checker</title>
    <meta name="description" content="Analisis SEO, ekstrak Meta Tags, struktur Heading, dan evaluasi tag Open Graph secara instan untuk optimasi website Anda." />
    <meta property="og:title" content="OptiWeb - Premium Open Graph Checker" />
    <meta property="og:description" content="Analisis SEO, ekstrak Meta Tags, struktur Heading, dan evaluasi tag Open Graph secara instan untuk optimasi website Anda." />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="OptiWeb - Premium Open Graph Checker" />
    <meta name="twitter:description" content="Analisis SEO, ekstrak Meta Tags, struktur Heading, dan evaluasi tag Open Graph secara instan untuk optimasi website Anda." />
    <link rel="canonical" href="https://optiweb.app/" />
</svelte:head>

<div class="min-h-screen bg-slate-50 dark:bg-[#09090b] text-slate-900 dark:text-slate-200 font-['Outfit'] relative overflow-hidden selection:bg-indigo-500/30 transition-colors duration-500">
    <div class="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-500/10 dark:bg-indigo-600/10 blur-[120px] pointer-events-none"></div>
    <div class="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-emerald-500/10 dark:bg-emerald-600/10 blur-[120px] pointer-events-none"></div>

    <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28 lg:py-32 space-y-12 lg:space-y-16">
        
        <div class="text-center space-y-6 max-w-3xl mx-auto">
            <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 backdrop-blur-md shadow-lg dark:shadow-2xl mb-4 transition-transform hover:scale-105 cursor-default">
                <span class="flex h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"></span>
                <span class="text-xs font-bold tracking-wide text-slate-600 dark:text-slate-300 uppercase">Pro SEO Analyzer</span>
            </div>
            <h1 class="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1]">
                Analyze your <br/>
                <span class="text-indigo-600 dark:text-indigo-400">Digital Footprint</span>
            </h1>
            <p class="text-lg md:text-xl text-slate-600 dark:text-slate-400 leading-relaxed font-light">
                Masukkan URL untuk memvalidasi meta tag, mengecek performa Open Graph, dan mendapatkan rekomendasi cerdas secara instan.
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
                <div class="absolute -inset-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-500 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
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
        </div>

        {#if form?.error}
            <div class="max-w-3xl mx-auto transform transition-all duration-500 animate-slide-up">
                <div class="p-6 md:p-8 rounded-2xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 backdrop-blur-md flex items-start shadow-xl dark:shadow-2xl">
                    <div class="p-3 bg-red-100 dark:bg-red-500/20 rounded-xl mr-5 text-red-500 dark:text-red-400 shadow-sm dark:shadow-inner"><AlertTriangle size={24} /></div>
                    <div class="space-y-3 mt-1">
                        <h3 class="font-bold text-lg text-red-700 dark:text-red-200 tracking-wide">{form.error}</h3>
                        {#if form?.detail}
                            <p class="text-sm text-red-600 dark:text-red-200/80 leading-relaxed bg-red-100/50 dark:bg-red-500/10 p-4 rounded-xl border border-red-200/50 dark:border-red-500/20 font-medium dark:font-light">
                                <span class="font-bold text-red-700 dark:text-red-300 flex items-center gap-2 mb-1"><Lightbulb size={16} /> Penjelasan Kendala:</span> 
                                {form.detail}
                            </p>
                        {/if}
                    </div>
                </div>
            </div>
        {/if}

        {#if form?.success}
            <div class="grid grid-cols-1 xl:grid-cols-12 gap-8 lg:gap-12 animate-slide-up">
                
                <div class="xl:col-span-5 space-y-8">
                    <div class="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-3xl p-6 lg:p-8 backdrop-blur-xl shadow-xl dark:shadow-2xl space-y-8">
                        <div class="flex items-center gap-4 border-b border-slate-100 dark:border-white/10 pb-5">
                            <div class="p-2.5 bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 rounded-xl shadow-sm dark:shadow-inner"><Smartphone size={20} /></div>
                            <h2 class="text-2xl font-bold text-slate-900 dark:text-white tracking-wide">Social Previews</h2>
                        </div>
                        
                        <div class="space-y-3 group">
                            <h3 class="text-[11px] font-bold text-slate-500 uppercase tracking-[0.2em] pl-1">Facebook / LinkedIn</h3>
                            <div class="bg-slate-50 dark:bg-slate-900 rounded-2xl overflow-hidden shadow-lg border border-slate-200 dark:border-slate-700/50 transition-all duration-500 group-hover:border-slate-300 dark:group-hover:border-slate-500/50 group-hover:shadow-xl dark:group-hover:shadow-[0_8px_30px_rgb(0,0,0,0.4)]">
                                {#if form.og?.image}
                                    <div class="aspect-[1.91/1] w-full bg-slate-200 dark:bg-slate-800 relative overflow-hidden">
                                        <img src={form.og.image} alt="OG" class="object-cover w-full h-full transition-transform duration-700 group-hover:scale-105 {form.og.imageError ? 'opacity-30 grayscale blur-sm' : ''}" />
                                        {#if form.og.imageError}
                                            <div class="absolute inset-0 flex flex-col items-center justify-center p-6 text-center z-10">
                                                <div class="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 backdrop-blur-md rounded-2xl p-5 shadow-2xl flex flex-col items-center">
                                                    <AlertTriangle size={32} class="mb-3 text-red-500 dark:text-red-400 drop-shadow-sm" />
                                                    <span class="text-[10px] font-bold bg-red-500 text-white px-3 py-1.5 rounded-full uppercase tracking-wider shadow-md">Broken Image</span>
                                                    <p class="text-xs font-bold dark:font-medium mt-3 text-red-700 dark:text-red-200 bg-white/80 dark:bg-black/60 px-3 py-1.5 rounded-lg border border-red-200 dark:border-white/5">{form.og.imageError}</p>
                                                </div>
                                            </div>
                                        {/if}
                                    </div>
                                {:else}
                                    <div class="aspect-[1.91/1] w-full bg-slate-100 dark:bg-slate-800 flex flex-col items-center justify-center text-slate-400 dark:text-slate-600 border-b border-slate-200 dark:border-slate-700/50">
                                        <ImageOff size={48} class="mb-3 opacity-50 dark:opacity-20" />
                                        <span class="text-xs font-bold uppercase tracking-wider">No Image</span>
                                    </div>
                                {/if}
                                <div class="p-5 bg-white dark:bg-slate-100 text-slate-900 border-t border-slate-100 dark:border-transparent">
                                    <p class="text-[11px] text-slate-500 uppercase tracking-widest truncate mb-1.5 font-bold dark:font-medium">
                                        {form.og?.siteName || new URL(form.url).hostname}
                                    </p>
                                    <h3 class="text-[17px] font-black dark:font-bold leading-snug mb-1.5 line-clamp-2 text-slate-900">
                                        {form.og?.title || 'No Title Provided'}
                                    </h3>
                                    <p class="text-[14px] text-slate-600 line-clamp-1 font-medium dark:font-normal">
                                        {form.og?.description || 'No description available.'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div class="space-y-3 group mt-8">
                            <h3 class="text-[11px] font-bold text-slate-500 uppercase tracking-[0.2em] pl-1">Twitter (X)</h3>
                            <div class="bg-white dark:bg-[#15202b] rounded-2xl overflow-hidden shadow-lg border border-slate-200 dark:border-slate-700/50 transition-all duration-500 group-hover:border-slate-300 dark:group-hover:border-slate-500/50 group-hover:shadow-xl dark:group-hover:shadow-[0_8px_30px_rgb(0,0,0,0.4)]">
                                {#if form.og?.image}
                                    <div class="aspect-[1.91/1] w-full bg-slate-200 dark:bg-slate-800 relative overflow-hidden border-b border-slate-200 dark:border-slate-700/50">
                                        <img src={form.og.image} alt="Twitter" class="object-cover w-full h-full transition-transform duration-700 group-hover:scale-105 {form.og.imageError ? 'opacity-30 grayscale blur-sm' : ''}" />
                                        {#if form.og.imageError}
                                            <div class="absolute inset-0 flex items-center justify-center p-6 text-center z-10">
                                                <div class="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 backdrop-blur-md rounded-2xl p-4 shadow-xl">
                                                    <span class="text-[10px] font-bold bg-red-500 text-white px-3 py-1.5 rounded-full uppercase tracking-wider">Broken Image</span>
                                                </div>
                                            </div>
                                        {/if}
                                    </div>
                                {/if}
                                <div class="p-5">
                                    <h3 class="text-[15px] font-black dark:font-bold text-slate-900 dark:text-white leading-snug mb-1.5 line-clamp-1">
                                        {form.og?.title || 'No Title Provided'}
                                    </h3>
                                    <p class="text-[14px] text-slate-600 dark:text-slate-400 line-clamp-2 mb-3 font-medium dark:font-normal">
                                        {form.og?.description || 'No description available for this page.'}
                                    </p>
                                    <p class="text-[13px] text-slate-500 flex items-center gap-1.5 font-bold dark:font-medium">
                                        <svg viewBox="0 0 24 24" class="w-4 h-4 fill-current opacity-70"><path d="M11.96 14.945c-.067 0-.136-.01-.203-.027-1.13-.318-2.097-.986-2.795-1.932-.832-1.125-1.176-2.508-.968-3.893s.942-2.605 2.068-3.438l3.53-2.608c2.322-1.716 5.61-1.224 7.33 1.1.83 1.127 1.175 2.51.967 3.895s-.943 2.605-2.07 3.438l-1.48 1.094c-.333.246-.804.175-1.05-.158-.246-.334-.176-.804.158-1.05l1.48-1.095c.803-.592 1.327-1.463 1.476-2.45.148-.988-.098-1.975-.69-2.778-1.225-1.656-3.572-2.01-5.23-.784l-3.53 2.608c-.802.593-1.326 1.464-1.475 2.45-.15.99.097 1.975.69 2.778.498.675 1.187 1.15 1.992 1.377.4.114.633.528.52.928-.092.33-.394.547-.722.547z"></path><path d="M7.27 22.054c-1.61 0-3.197-.735-4.225-2.125-.832-1.127-1.176-2.51-.968-3.894s.943-2.605 2.07-3.438l1.478-1.094c.334-.245.805-.175 1.05.158s.177.804-.157 1.05l-1.48 1.095c-.803.593-1.326 1.464-1.475 2.45-.148.99.097 1.975.69 2.778 1.225 1.657 3.57 2.01 5.23.785l3.528-2.608c1.658-1.225 2.01-3.57.785-5.23-.498-.674-1.187-1.15-1.992-1.376-.4-.113-.633-.527-.52-.927.112-.4.528-.63.926-.522 1.13.318 2.096.986 2.794 1.932 1.717 2.324 1.224 5.612-1.1 7.33l-3.53 2.608c-.933.693-2.023 1.026-3.105 1.026z"></path></svg>
                                        {new URL(form.url).hostname}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="xl:col-span-7 space-y-8 lg:space-y-12">
                    {#if form.recommendations && form.recommendations.length > 0}
                        <div class="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-3xl p-6 lg:p-10 backdrop-blur-xl shadow-xl dark:shadow-2xl relative overflow-hidden">
                            <div class="absolute top-0 right-0 w-64 h-64 bg-emerald-100 dark:bg-emerald-500/5 rounded-full blur-[80px] pointer-events-none"></div>
                            
                            <div class="flex items-center gap-4 border-b border-slate-100 dark:border-white/10 pb-6 mb-8 relative z-10">
                                <div class="p-3 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-xl shadow-sm dark:shadow-inner"><Lightbulb size={24} /></div>
                                <h2 class="text-2xl font-black text-slate-900 dark:text-white tracking-wide">SEO Intelligence</h2>
                            </div>
                            
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-5 relative z-10">
                                {#each form.recommendations as rec}
                                    <div class="p-6 rounded-2xl border backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl
                                        {rec.type === 'error' ? 'bg-red-50 dark:bg-red-500/5 border-red-200 dark:border-red-500/20 hover:border-red-300 dark:hover:border-red-500/40' : 
                                         rec.type === 'warning' ? 'bg-amber-50 dark:bg-amber-500/5 border-amber-200 dark:border-amber-500/20 hover:border-amber-300 dark:hover:border-amber-500/40' : 
                                         'bg-emerald-50 dark:bg-emerald-500/5 border-emerald-200 dark:border-emerald-500/20 hover:border-emerald-300 dark:hover:border-emerald-500/40'}">
                                        
                                        <div class="flex items-start gap-4">
                                            <div class="mt-0.5">
                                                {#if rec.type === 'error'}
                                                    <XCircle size={28} class="text-red-500 dark:text-red-400 drop-shadow" />
                                                {:else if rec.type === 'warning'}
                                                    <AlertTriangle size={28} class="text-amber-500 dark:text-amber-400 drop-shadow" />
                                                {:else}
                                                    <CheckCircle size={28} class="text-emerald-500 dark:text-emerald-400 drop-shadow" />
                                                {/if}
                                            </div>
                                            <div>
                                                <h3 class="font-bold text-[14px] tracking-wide uppercase mb-2 
                                                    {rec.type === 'error' ? 'text-red-700 dark:text-red-400' : rec.type === 'warning' ? 'text-amber-700 dark:text-amber-400' : 'text-emerald-700 dark:text-emerald-400'}">
                                                    {rec.type === 'error' ? 'Critical Fix' : rec.type === 'warning' ? 'Needs Improvement' : 'Excellent'}
                                                </h3>
                                                <p class="text-[14px] font-medium dark:font-light leading-relaxed 
                                                    {rec.type === 'error' ? 'text-red-800 dark:text-red-200/90' : rec.type === 'warning' ? 'text-amber-800 dark:text-amber-200/90' : 'text-emerald-800 dark:text-emerald-200/90'}">
                                                    {rec.message}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                {/each}
                            </div>
                        </div>
                    {/if}

                    <div class="bg-white dark:bg-[#18181b]/80 border border-slate-200 dark:border-white/5 rounded-3xl p-6 lg:p-10 shadow-xl dark:shadow-2xl relative overflow-hidden backdrop-blur-xl">
                        <div class="flex items-center gap-4 border-b border-slate-100 dark:border-white/10 pb-6 mb-8">
                            <div class="p-3 bg-purple-100 dark:bg-purple-500/20 text-purple-600 dark:text-purple-400 rounded-xl shadow-sm dark:shadow-inner"><Search size={24} /></div>
                            <h2 class="text-2xl font-black text-slate-900 dark:text-white tracking-wide">Raw Meta Data</h2>
                        </div>
                        
                        <div class="bg-slate-50 dark:bg-black/60 border border-slate-200 dark:border-white/5 rounded-2xl overflow-hidden backdrop-blur-sm shadow-inner">
                            <div class="px-6 py-5 border-b border-slate-200 dark:border-white/5 bg-slate-100 dark:bg-white/5">
                                <code class="text-sm font-bold text-purple-600 dark:text-purple-300 break-all leading-relaxed block">
                                    &lt;title&gt; {form.title} &lt;/title&gt;
                                </code>
                            </div>
                            <ul class="divide-y divide-slate-200 dark:divide-white/5 max-h-[500px] overflow-y-auto custom-scrollbar">
                                {#each form.metaTags || [] as meta}
                                    <li class="p-6 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors group">
                                        <div class="flex flex-col gap-4">
                                            <div class="flex flex-wrap gap-2">
                                                {#if meta.property}
                                                    <span class="inline-flex items-center rounded-lg bg-indigo-100 dark:bg-indigo-500/10 px-3 py-1.5 text-[11px] font-black tracking-wider uppercase text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/20 group-hover:bg-indigo-200 dark:group-hover:bg-indigo-500/20 transition-colors">
                                                        property="{meta.property}"
                                                    </span>
                                                {/if}
                                                {#if meta.name}
                                                    <span class="inline-flex items-center rounded-lg bg-emerald-100 dark:bg-emerald-500/10 px-3 py-1.5 text-[11px] font-black tracking-wider uppercase text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/20 group-hover:bg-emerald-200 dark:group-hover:bg-emerald-500/20 transition-colors">
                                                        name="{meta.name}"
                                                    </span>
                                                {/if}
                                            </div>
                                            <div class="text-[14px] text-slate-700 dark:text-slate-300 break-words font-mono bg-white dark:bg-black/40 p-4 rounded-xl border border-slate-200 dark:border-white/5 leading-relaxed shadow-sm">
                                                {meta.content}
                                            </div>
                                        </div>
                                    </li>
                                {/each}
                                {#if (form.metaTags || []).length === 0}
                                    <li class="p-10 text-center text-slate-500 font-medium text-lg">
                                        Tidak ada meta tag yang ditemukan pada halaman ini.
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
                Hasil analisis SEO Anda saat ini akan hilang jika Anda berpindah ke halaman lain. Apakah Anda yakin ingin melanjutkannya?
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

    .custom-scrollbar::-webkit-scrollbar {
        width: 8px;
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
