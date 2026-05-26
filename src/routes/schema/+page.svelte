<script lang="ts">
    import { page } from '$app/state';
    import { enhance } from '$app/forms';
    import { beforeNavigate, goto } from '$app/navigation';
    import type { ActionData } from './$types';
    import { BrainCircuit, Loader2, AlertTriangle, FileJson, CheckCircle, Search, Terminal } from '@lucide/svelte';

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
    <title>OptiWeb - Schema Markup Extractor</title>
    <meta name="description" content="Validasi dan ekstrak JSON-LD Structured Data pada website Anda untuk siap tampil sebagai Rich Snippets di Google." />
    <meta property="og:title" content="OptiWeb - Schema Markup Extractor" />
    <meta property="og:description" content="Validasi dan ekstrak JSON-LD Structured Data pada website Anda untuk siap tampil sebagai Rich Snippets di Google." />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="OptiWeb - Schema Markup Extractor" />
    <meta name="twitter:description" content="Validasi dan ekstrak JSON-LD Structured Data pada website Anda untuk siap tampil sebagai Rich Snippets di Google." />
    <link rel="canonical" href="https://optiweb.app/schema" />
</svelte:head>

<div class="min-h-screen bg-slate-50 dark:bg-[#09090b] text-slate-900 dark:text-slate-200 font-['Outfit'] relative overflow-hidden selection:bg-cyan-500/30 transition-colors duration-500">
    <div class="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-cyan-500/10 dark:bg-cyan-600/10 blur-[120px] pointer-events-none"></div>
    <div class="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-fuchsia-500/10 dark:bg-fuchsia-600/10 blur-[120px] pointer-events-none"></div>

    <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28 lg:py-32 space-y-12 lg:space-y-16">
        
        <div class="text-center space-y-6 max-w-3xl mx-auto">
            <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 backdrop-blur-md shadow-lg dark:shadow-2xl mb-4 transition-transform hover:scale-105 cursor-default">
                <span class="flex h-2 w-2 rounded-full bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.8)] animate-pulse"></span>
                <span class="text-xs font-bold tracking-wide text-slate-600 dark:text-slate-300 uppercase">Rich Snippets</span>
            </div>
            <h1 class="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1]">
                Schema <span class="text-cyan-600 dark:text-cyan-400">Markup</span> Validator
            </h1>
            <p class="text-lg md:text-xl text-slate-600 dark:text-slate-400 leading-relaxed font-light">
                Ekstrak dan validasi tag JSON-LD (Structured Data) pada website Anda untuk mendominasi Google Rich Snippets.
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
                <div class="absolute -inset-1 bg-gradient-to-r from-cyan-500 via-blue-500 to-fuchsia-500 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
                <div class="relative flex items-center bg-white/95 dark:bg-[#18181b]/90 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden shadow-xl dark:shadow-2xl transition-colors duration-500">
                    <div class="pl-6 text-slate-400">
                        <BrainCircuit size={24} />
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
                            Extract
                        {/if}
                    </button>
                </div>
            </form>
            
            {#if loading}
                <p class="text-center mt-6 text-sm text-cyan-600 dark:text-cyan-400/80 animate-pulse font-medium dark:font-light">
                    Mencari tag application/ld+json dan mem-parsing Structured Data...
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
                                <span class="font-bold text-red-700 dark:text-red-300 flex items-center gap-2 mb-1"><AlertTriangle size={16} /> Detail:</span> 
                                {form.detail}
                            </p>
                        {/if}
                    </div>
                </div>
            </div>
        {/if}

        {#if form?.success}
            <div class="space-y-8 animate-slide-up max-w-5xl mx-auto">
                
                <div class="bg-white dark:bg-[#18181b]/80 border border-slate-200 dark:border-white/10 rounded-3xl p-6 lg:p-8 backdrop-blur-xl shadow-xl dark:shadow-2xl">
                    <div class="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-100 dark:border-white/10 pb-6 mb-8">
                        <div class="flex items-center gap-4">
                            <div class="p-3 bg-cyan-100 dark:bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 rounded-xl"><FileJson size={28} /></div>
                            <div>
                                <h2 class="text-2xl font-black text-slate-900 dark:text-white tracking-wide">Structured Data (JSON-LD)</h2>
                                <p class="text-slate-500 text-sm mt-1">{form.url}</p>
                            </div>
                        </div>
                        {#if form.hasSchema}
                            <div class="flex flex-wrap gap-2">
                                {#each form.schemaTypes as type}
                                    <span class="px-3 py-1 bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-full border border-slate-200 dark:border-white/10">
                                        @type: {type}
                                    </span>
                                {/each}
                            </div>
                        {/if}
                    </div>

                    {#if form.hasSchema}
                        <div class="space-y-8">
                            <div class="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 rounded-2xl p-6 flex items-start gap-4">
                                <div class="p-2 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-full"><CheckCircle size={20} /></div>
                                <div>
                                    <h3 class="text-lg font-bold text-emerald-800 dark:text-emerald-300">Schema Markup Ditemukan!</h3>
                                    <p class="text-sm text-emerald-700 dark:text-emerald-400/90 mt-1">Website ini memuat {form.schemas.length} objek schema yang valid. Googlebot dapat menggunakannya untuk menayangkan Rich Snippets.</p>
                                </div>
                            </div>

                            {#each form.schemas as schema, i}
                                <div class="rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 shadow-lg">
                                    <div class="bg-slate-100 dark:bg-white/5 px-4 py-3 flex items-center justify-between border-b border-slate-200 dark:border-white/10">
                                        <div class="flex items-center gap-2">
                                            <Terminal size={16} class="text-slate-500" />
                                            <span class="text-sm font-bold text-slate-700 dark:text-slate-300">Schema Object #{i + 1}</span>
                                        </div>
                                        <span class="text-xs font-mono font-bold text-cyan-600 dark:text-cyan-400 bg-cyan-100 dark:bg-cyan-500/20 px-2.5 py-1 rounded-md">
                                            {schema['@type'] || 'Unknown'}
                                        </span>
                                    </div>
                                    <div class="bg-slate-50 dark:bg-black/60 p-6 overflow-x-auto">
                                        <pre class="text-[13px] font-mono text-slate-800 dark:text-slate-300 whitespace-pre-wrap">{JSON.stringify(schema, null, 2)}</pre>
                                    </div>
                                </div>
                            {/each}
                        </div>
                    {:else}
                        <div class="text-center py-12 px-4">
                            <div class="w-20 h-20 bg-slate-100 dark:bg-white/5 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-6">
                                <Search size={32} />
                            </div>
                            <h3 class="text-2xl font-bold text-slate-800 dark:text-white mb-3">Tidak Ada Schema Markup</h3>
                            <p class="text-slate-500 max-w-md mx-auto">Kami tidak dapat menemukan tag <code>&lt;script type="application/ld+json"&gt;</code> di halaman ini. Anda kehilangan potensi traffic dari Rich Snippets.</p>
                        </div>
                    {/if}
                </div>

            </div>
        {/if}
    </div>
</div>

{#if showNavWarning}
    <div class="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 transition-opacity duration-300">
        <div class="bg-white dark:bg-[#18181b] border border-slate-200 dark:border-white/10 rounded-3xl p-8 max-w-md w-full shadow-2xl relative transform transition-all scale-100 opacity-100">
            <div class="w-14 h-14 bg-cyan-100 dark:bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 rounded-full flex items-center justify-center mx-auto mb-5 shadow-inner">
                <AlertTriangle size={28} />
            </div>
            <h3 class="text-2xl font-black text-center text-slate-900 dark:text-white mb-3">Tinggalkan Halaman?</h3>
            <p class="text-slate-600 dark:text-slate-400 text-center text-[15px] font-medium dark:font-light leading-relaxed mb-8">
                Data schema yang sudah diekstrak ini akan hilang jika Anda berpindah halaman. Lanjutkan?
            </p>
            <div class="flex flex-col-reverse sm:flex-row gap-3">
                <button onclick={() => showNavWarning = false} class="flex-1 py-3 px-4 rounded-xl font-bold text-slate-700 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 transition-colors">
                    Batal
                </button>
                <button onclick={confirmLeave} class="flex-1 py-3 px-4 rounded-xl font-bold text-white bg-cyan-500 hover:bg-cyan-600 dark:bg-cyan-600 dark:hover:bg-cyan-700 shadow-lg shadow-cyan-500/30 transition-all active:scale-95">
                    Ya, Tinggalkan
                </button>
            </div>
        </div>
    </div>
{/if}

<style>
    .animate-slide-up {
        animation: slideUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    @keyframes slideUp {
        0% { opacity: 0; transform: translateY(40px); }
        100% { opacity: 1; transform: translateY(0); }
    }
</style>
