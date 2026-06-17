<script lang="ts">
    import { page } from '$app/state';
    import { enhance } from '$app/forms';
    import { beforeNavigate, goto } from '$app/navigation';
    import type { ActionData } from './$types';
    import { ShieldCheck, Loader2, AlertTriangle, CheckCircle, XCircle, ShieldAlert, Shield, Lock, Unlock, FileCode2, Info, Copy, Check } from '@lucide/svelte';

    let { form }: { form: ActionData } = $props();
    let loading = $state(false);

    let showNavWarning = $state(false);
    let pendingNav = $state<{ url: URL | null, bypass: boolean }>({ url: null, bypass: false });

    // CSP Generator State
    const cspTabs = ['html', 'htaccess', 'apache', 'nginx'] as const;
    type CspTab = typeof cspTabs[number];
    let activeCspTab = $state<CspTab>('html');
    let copiedText = $state<string | null>(null);

    let cspString = $derived(`default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self'${form?.puppeteerAnalysis?.blockedDomains?.length ? ' ' + form.puppeteerAnalysis.blockedDomains.join(' ') : ''};`);
    let cspGenerators = $derived<Record<CspTab, string>>({
        html: `<meta http-equiv="Content-Security-Policy" content="${cspString}">`,
        htaccess: `<IfModule mod_headers.c>\n    Header set Content-Security-Policy "${cspString}"\n</IfModule>`,
        apache: `Header always set Content-Security-Policy "${cspString}"`,
        nginx: `add_header Content-Security-Policy "${cspString}" always;`
    });

    async function copyToClipboard(text: string, type: string) {
        try {
            await navigator.clipboard.writeText(text);
            copiedText = type;
            setTimeout(() => { copiedText = null; }, 2000);
        } catch (err) {
            console.error('Failed to copy', err);
        }
    }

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
    <title>OptiWeb - Security Scanner</title>
    <meta name="description" content="Pindai kerentanan dasar website, HTTP Security Headers, dan perlindungan CSRF untuk keamanan web yang lebih kuat." />
    <meta property="og:title" content="OptiWeb - Security Scanner" />
    <meta property="og:description" content="Pindai kerentanan dasar website, HTTP Security Headers, dan perlindungan CSRF untuk keamanan web yang lebih kuat." />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="OptiWeb - Security Scanner" />
    <meta name="twitter:description" content="Pindai kerentanan dasar website, HTTP Security Headers, dan perlindungan CSRF untuk keamanan web yang lebih kuat." />
    <link rel="canonical" href="https://optiweb.app/security" />
</svelte:head>

<div class="min-h-screen bg-slate-50 dark:bg-[#09090b] text-slate-900 dark:text-slate-200 font-['Outfit'] relative overflow-hidden selection:bg-red-500/30 transition-colors duration-500">
    <!-- Ambient Background Glows -->
    <div class="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-red-500/15 dark:bg-red-600/10 blur-[120px] pointer-events-none"></div>
    <div class="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-rose-500/10 dark:bg-rose-600/10 blur-[120px] pointer-events-none"></div>

    <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28 lg:py-32 space-y-12 lg:space-y-16">
        
        <!-- Header -->
        <div class="text-center space-y-6 max-w-3xl mx-auto">
            <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 backdrop-blur-md shadow-lg dark:shadow-2xl mb-4 transition-transform hover:scale-105 cursor-default">
                <span class="flex h-2 w-2 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]"></span>
                <span class="text-xs font-bold tracking-wide text-slate-600 dark:text-slate-300 uppercase">Cyber Intelligence</span>
            </div>
            <h1 class="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1]">
                Website <span class="text-red-600 dark:text-red-400">Security</span>
            </h1>
            <p class="text-lg md:text-xl text-slate-600 dark:text-slate-400 leading-relaxed font-light">
                Pindai kerentanan keamanan dasar (seperti CSRF & XSS Header) untuk memastikan perlindungan optimal bagi pengguna Anda.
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
                <div class="absolute -inset-1 bg-gradient-to-r from-red-500 via-rose-500 to-pink-500 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
                <div class="relative flex items-center bg-white/95 dark:bg-[#18181b]/90 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden shadow-xl dark:shadow-2xl transition-colors duration-500">
                    <div class="pl-6 text-slate-400">
                        <ShieldCheck size={24} />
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
                            Scan
                        {/if}
                    </button>
                </div>
            </form>
            
            {#if loading}
                <div class="flex items-center justify-center gap-3 mt-8 animate-pulse">
                    <div class="p-2 bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400 rounded-full">
                        <ShieldAlert size={20} class="animate-bounce" />
                    </div>
                    <p class="text-sm text-red-600 dark:text-red-400/90 font-medium dark:font-light">
                        Menginspeksi perlindungan CSRF, HTTPS, dan Headers keamanan...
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
                
                <!-- Quick Overview Grid -->
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <!-- HTTPS Status -->
                    <div class="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-3xl p-6 backdrop-blur-xl shadow-xl dark:shadow-2xl relative overflow-hidden group hover:-translate-y-1 transition-transform">
                        <div class="absolute top-0 right-0 w-32 h-32 {form.isHttps ? 'bg-emerald-100 dark:bg-emerald-500/10' : 'bg-red-100 dark:bg-red-500/10'} rounded-full blur-[40px]"></div>
                        <div class="flex items-center gap-4 mb-4 relative z-10">
                            <div class="p-3 {form.isHttps ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400' : 'bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400'} rounded-2xl shadow-sm dark:shadow-inner">
                                {#if form.isHttps}<Lock size={24} />{:else}<Unlock size={24} />{/if}
                            </div>
                            <div>
                                <h3 class="font-bold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Koneksi SSL</h3>
                                <p class="text-xl font-black text-slate-900 dark:text-white">{form.isHttps ? 'Terproteksi' : 'Tidak Aman'}</p>
                            </div>
                        </div>
                    </div>

                    <!-- CSRF Status -->
                    <div class="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-3xl p-6 backdrop-blur-xl shadow-xl dark:shadow-2xl relative overflow-hidden group hover:-translate-y-1 transition-transform">
                        <div class="absolute top-0 right-0 w-32 h-32 {form.csrf.formsWithoutCsrf === 0 && form.csrf.totalPostForms > 0 ? 'bg-blue-100 dark:bg-blue-500/10' : form.csrf.formsWithoutCsrf > 0 ? 'bg-red-100 dark:bg-red-500/10' : 'bg-slate-100 dark:bg-slate-500/10'} rounded-full blur-[40px]"></div>
                        <div class="flex items-center gap-4 mb-4 relative z-10">
                            <div class="p-3 {form.csrf.formsWithoutCsrf === 0 && form.csrf.totalPostForms > 0 ? 'bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400' : form.csrf.formsWithoutCsrf > 0 ? 'bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400' : 'bg-slate-100 dark:bg-slate-500/20 text-slate-600 dark:text-slate-400'} rounded-2xl shadow-sm dark:shadow-inner">
                                <Shield size={24} />
                            </div>
                            <div>
                                <h3 class="font-bold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">CSRF Token</h3>
                                <p class="text-xl font-black text-slate-900 dark:text-white">
                                    {form.csrf.totalPostForms === 0 ? 'Tidak Ada Form' : form.csrf.formsWithoutCsrf > 0 ? 'Rentan (Vulnerable)' : 'Aman'}
                                </p>
                            </div>
                        </div>
                    </div>

                    <!-- Headers Status -->
                    <div class="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-3xl p-6 backdrop-blur-xl shadow-xl dark:shadow-2xl relative overflow-hidden group hover:-translate-y-1 transition-transform">
                        <div class="absolute top-0 right-0 w-32 h-32 {form.securityHeaders.csp ? 'bg-emerald-100 dark:bg-emerald-500/10' : 'bg-amber-100 dark:bg-amber-500/10'} rounded-full blur-[40px]"></div>
                        <div class="flex items-center gap-4 mb-4 relative z-10">
                            <div class="p-3 {form.securityHeaders.csp ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400' : 'bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400'} rounded-2xl shadow-sm dark:shadow-inner">
                                <FileCode2 size={24} />
                            </div>
                            <div>
                                <h3 class="font-bold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Header CSP</h3>
                                <p class="text-xl font-black text-slate-900 dark:text-white">
                                    {form.securityHeaders.csp ? 'Diterapkan' : 'Hilang'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
                    <!-- Recommendations Panel -->
                    <div class="lg:col-span-7 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-3xl p-6 lg:p-10 backdrop-blur-xl shadow-xl dark:shadow-2xl relative overflow-hidden h-full">
                        <div class="flex items-center gap-4 border-b border-slate-100 dark:border-white/10 pb-6 mb-8">
                            <div class="p-3 bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 rounded-xl shadow-sm dark:shadow-inner"><ShieldCheck size={24} /></div>
                            <h2 class="text-2xl font-black text-slate-900 dark:text-white tracking-wide">Laporan Keamanan</h2>
                        </div>
                        
                        <div class="space-y-5">
                            {#each form.recommendations as rec}
                                <div class="p-6 rounded-2xl border backdrop-blur-md transition-all duration-300 hover:shadow-xl
                                    {rec.type === 'error' ? 'bg-red-50 dark:bg-red-500/5 border-red-200 dark:border-red-500/20 hover:border-red-300 dark:hover:border-red-500/40' : 
                                        rec.type === 'warning' ? 'bg-amber-50 dark:bg-amber-500/5 border-amber-200 dark:border-amber-500/20 hover:border-amber-300 dark:hover:border-amber-500/40' : 
                                        rec.type === 'info' ? 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20' :
                                        'bg-emerald-50 dark:bg-emerald-500/5 border-emerald-200 dark:border-emerald-500/20 hover:border-emerald-300 dark:hover:border-emerald-500/40'}">
                                    
                                    <div class="flex items-start gap-4">
                                        <div class="mt-0.5">
                                            {#if rec.type === 'error'}
                                                <XCircle size={28} class="text-red-500 dark:text-red-400 drop-shadow" />
                                            {:else if rec.type === 'warning'}
                                                <AlertTriangle size={28} class="text-amber-500 dark:text-amber-400 drop-shadow" />
                                            {:else if rec.type === 'info'}
                                                <Info size={28} class="text-slate-500 dark:text-slate-400 drop-shadow" />
                                            {:else}
                                                <CheckCircle size={28} class="text-emerald-500 dark:text-emerald-400 drop-shadow" />
                                            {/if}
                                        </div>
                                        <div>
                                            <h3 class="font-bold text-sm tracking-wide uppercase mb-2 
                                                {rec.type === 'error' ? 'text-red-700 dark:text-red-400' : rec.type === 'warning' ? 'text-amber-700 dark:text-amber-400' : rec.type === 'info' ? 'text-slate-700 dark:text-slate-300' : 'text-emerald-700 dark:text-emerald-400'}">
                                                {rec.title}
                                            </h3>
                                            <p class="text-sm font-medium dark:font-light leading-relaxed 
                                                {rec.type === 'error' ? 'text-red-800 dark:text-red-200/90' : rec.type === 'warning' ? 'text-amber-800 dark:text-amber-200/90' : rec.type === 'info' ? 'text-slate-600 dark:text-slate-400' : 'text-emerald-800 dark:text-emerald-200/90'}">
                                                {rec.message}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            {/each}
                        </div>
                    </div>

                    <!-- Right Column -->
                    <div class="lg:col-span-5 space-y-8">
                        <!-- CSRF Details (If errors exist) -->
                        {#if form.csrf.formsWithoutCsrf > 0}
                            <div class="bg-white dark:bg-[#18181b]/80 border border-slate-200 dark:border-white/5 rounded-3xl p-6 lg:p-8 backdrop-blur-xl shadow-xl dark:shadow-2xl">
                                <div class="flex items-center justify-between mb-4">
                                    <h3 class="text-lg font-bold text-red-600 dark:text-red-400">Kerentanan Form Terdeteksi</h3>
                                    <span class="bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400 text-xs font-bold px-3 py-1 rounded-full border border-red-200 dark:border-red-500/20">
                                        {form.csrf.formsWithoutCsrf} Form
                                    </span>
                                </div>
                                <p class="text-[13px] text-slate-500 dark:text-slate-400 mb-4 leading-relaxed font-medium dark:font-light">
                                    Pastikan setiap tag <code class="bg-slate-100 dark:bg-white/10 px-1 rounded">&lt;form method="POST"&gt;</code> memiliki tag input tersembunyi untuk CSRF token.
                                </p>
                                <div class="space-y-3">
                                    {#each form.csrf.csrfMissingFormsHtml as htmlSnippet}
                                        <div class="bg-slate-50 dark:bg-black/40 p-3 rounded-xl border border-red-200/50 dark:border-red-500/20 overflow-x-auto custom-scrollbar">
                                            <code class="text-xs text-red-700 dark:text-red-300 whitespace-nowrap font-mono">{htmlSnippet}</code>
                                        </div>
                                    {/each}
                                </div>
                            </div>
                        {/if}

                        <!-- Headers Detail -->
                        <div class="bg-white dark:bg-[#18181b]/80 border border-slate-200 dark:border-white/5 rounded-3xl p-6 lg:p-8 backdrop-blur-xl shadow-xl dark:shadow-2xl">
                            <h3 class="text-lg font-bold text-slate-900 dark:text-white mb-6">HTTP Security Headers</h3>
                            
                            <ul class="space-y-4">
                                <li class="flex items-center justify-between">
                                    <span class="text-sm font-medium text-slate-600 dark:text-slate-400">Strict-Transport-Security</span>
                                    <span class="text-xs font-bold px-3 py-1 rounded-full {form.securityHeaders.hsts ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400' : 'bg-slate-100 dark:bg-white/10 text-slate-500'}">
                                        {form.securityHeaders.hsts ? 'HSTS Aktif' : 'N/A'}
                                    </span>
                                </li>
                                <li class="flex items-center justify-between">
                                    <span class="text-sm font-medium text-slate-600 dark:text-slate-400">X-Frame-Options</span>
                                    <span class="text-xs font-bold px-3 py-1 rounded-full {form.securityHeaders.xFrame ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400' : 'bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400'}">
                                        {form.securityHeaders.xFrame ? form.securityHeaders.xFrame : 'Rentan Clickjacking'}
                                    </span>
                                </li>
                                <li class="flex items-center justify-between">
                                    <span class="text-sm font-medium text-slate-600 dark:text-slate-400">X-Content-Type-Options</span>
                                    <span class="text-xs font-bold px-3 py-1 rounded-full {form.securityHeaders.xContentType ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400' : 'bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400'}">
                                        {form.securityHeaders.xContentType ? 'nosniff' : 'MIME rentan'}
                                    </span>
                                </li>
                                <li class="flex items-center justify-between">
                                    <span class="text-sm font-medium text-slate-600 dark:text-slate-400">Content-Security-Policy</span>
                                    <span class="text-xs font-bold px-3 py-1 rounded-full {form.securityHeaders.csp ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400' : 'bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400'}">
                                        {form.securityHeaders.csp ? 'Terpasang' : 'Tidak Ada'}
                                    </span>
                                </li>
                            </ul>
                        </div>

                        <!-- Puppeteer Analysis Detail -->
                        {#if form.puppeteerAnalysis && (form.puppeteerAnalysis.cspViolations.length > 0 || form.puppeteerAnalysis.corsErrors.length > 0)}
                            <div class="bg-white dark:bg-[#18181b]/80 border border-slate-200 dark:border-white/5 rounded-3xl p-6 lg:p-8 backdrop-blur-xl shadow-xl dark:shadow-2xl">
                                <h3 class="text-lg font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-3">
                                    <div class="p-2 bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400 rounded-xl shadow-sm dark:shadow-inner"><ShieldAlert size={20} /></div>
                                    Simulasi Browser (Puppeteer)
                                </h3>
                                
                                {#if form.puppeteerAnalysis.cspViolations.length > 0}
                                    <div class="mb-6">
                                        <h4 class="text-sm font-bold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">Pelanggaran CSP</h4>
                                        <div class="space-y-2">
                                            {#each form.puppeteerAnalysis.cspViolations as violation}
                                                <div class="bg-red-50 dark:bg-red-500/10 p-3 rounded-xl border border-red-200/50 dark:border-red-500/20 overflow-x-auto custom-scrollbar">
                                                    <code class="text-[12px] leading-relaxed text-red-700 dark:text-red-300 whitespace-nowrap font-mono">{violation}</code>
                                                </div>
                                            {/each}
                                        </div>
                                    </div>
                                {/if}

                                {#if form.puppeteerAnalysis.corsErrors.length > 0}
                                    <div>
                                        <h4 class="text-sm font-bold text-slate-700 dark:text-slate-300 mb-3">Error CORS</h4>
                                        <div class="space-y-2">
                                            {#each form.puppeteerAnalysis.corsErrors as error}
                                                <div class="bg-amber-50 dark:bg-amber-500/10 p-3 rounded-xl border border-amber-200/50 dark:border-amber-500/20 overflow-x-auto custom-scrollbar">
                                                    <code class="text-[12px] leading-relaxed text-amber-700 dark:text-amber-300 whitespace-nowrap font-mono">{error}</code>
                                                </div>
                                            {/each}
                                        </div>
                                    </div>
                                {/if}
                            </div>
                        {/if}

                        <!-- CSP Generator -->
                        {#if form.securityHeaders && !form.securityHeaders.csp}
                            <div class="bg-white dark:bg-[#18181b]/80 border border-slate-200 dark:border-white/5 rounded-3xl p-6 lg:p-8 backdrop-blur-xl shadow-xl dark:shadow-2xl">
                                <div class="flex items-center justify-between mb-6">
                                    <div>
                                        <h3 class="text-lg font-bold text-slate-900 dark:text-white">CSP Generator</h3>
                                        <p class="text-[13px] text-slate-500 dark:text-slate-400 mt-1">Salin kode ini untuk menerapkan Content-Security-Policy.</p>
                                    </div>
                                    <div class="p-2 bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 rounded-xl shadow-sm dark:shadow-inner">
                                        <FileCode2 size={20} />
                                    </div>
                                </div>

                                <!-- Tabs -->
                                <div class="flex items-center gap-2 mb-4 bg-slate-100 dark:bg-black/20 p-1.5 rounded-xl border border-slate-200 dark:border-white/5 overflow-x-auto custom-scrollbar">
                                    {#each cspTabs as tab}
                                        <button 
                                            onclick={() => activeCspTab = tab}
                                            class="flex-1 min-w-[80px] px-3 py-2 text-xs font-bold rounded-lg transition-all capitalize
                                                {activeCspTab === tab 
                                                    ? 'bg-white dark:bg-[#18181b] text-slate-900 dark:text-white shadow-sm border border-slate-200 dark:border-white/10' 
                                                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-white/5'}"
                                        >
                                            {tab === 'htaccess' ? '.htaccess' : tab}
                                        </button>
                                    {/each}
                                </div>

                                <!-- Code Block -->
                                <div class="relative group">
                                    <div class="bg-slate-50 dark:bg-black/40 p-4 rounded-xl border border-slate-200 dark:border-white/10 overflow-x-auto custom-scrollbar">
                                        <code class="text-xs text-slate-800 dark:text-slate-300 font-mono whitespace-pre block">{cspGenerators[activeCspTab]}</code>
                                    </div>
                                    <button 
                                        onclick={() => copyToClipboard(cspGenerators[activeCspTab], activeCspTab)}
                                        class="absolute top-3 right-3 p-2 bg-white/90 dark:bg-[#18181b]/90 backdrop-blur border border-slate-200 dark:border-white/10 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white shadow-sm transition-all opacity-0 group-hover:opacity-100 hover:scale-105 active:scale-95"
                                        title="Copy to clipboard"
                                    >
                                        {#if copiedText === activeCspTab}
                                            <Check size={16} class="text-emerald-500" />
                                        {:else}
                                            <Copy size={16} />
                                        {/if}
                                    </button>
                                </div>
                            </div>
                        {/if}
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
                Laporan kerentanan keamanan web Anda saat ini akan hilang jika Anda berpindah halaman. Yakin ingin keluar?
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
        height: 8px;
    }
    .custom-scrollbar::-webkit-scrollbar-track {
        background: transparent;
    }
    .custom-scrollbar::-webkit-scrollbar-thumb {
        background: rgba(148, 163, 184, 0.3);
        border-radius: 10px;
    }
    .dark .custom-scrollbar::-webkit-scrollbar-thumb {
        background: rgba(255, 255, 255, 0.1);
    }
</style>
