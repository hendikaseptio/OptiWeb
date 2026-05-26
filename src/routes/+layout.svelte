<script lang="ts">
	import './layout.css';
	import favicon from '$lib/assets/favicon.svg';
    import { BarChart3, Search, Sun, Moon, Map, ShieldCheck, Unlink, BrainCircuit } from '@lucide/svelte';
    import { page } from '$app/state';
    import { onMount } from 'svelte';

	let { children } = $props();
    let isDark = $state(true);

    onMount(() => {
        // Cek localStorage atau system preference
        if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            isDark = true;
            document.documentElement.classList.add('dark');
        } else {
            isDark = false;
            document.documentElement.classList.remove('dark');
        }
    });

    function toggleTheme() {
        isDark = !isDark;
        if (isDark) {
            document.documentElement.classList.add('dark');
            localStorage.theme = 'dark';
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.theme = 'light';
        }
    }
</script>

<svelte:head>
    <link rel="icon" href={favicon} />
    <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
</svelte:head>

<!-- Global Navbar -->
<div class="fixed top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-4 w-[95vw] max-w-fit">
    <nav class="flex items-center gap-1 p-1 bg-white/90 dark:bg-[#18181b]/90 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-full shadow-xl dark:shadow-2xl transition-colors duration-500 overflow-x-auto custom-scrollbar-hide">
        <a href="/" class="flex items-center gap-2 px-4 py-2 rounded-full text-[13px] whitespace-nowrap font-semibold transition-all duration-300 {page.url.pathname === '/' ? 'bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 shadow-sm border border-indigo-100 dark:border-indigo-500/20' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 border border-transparent'}">
            <Search size={14} />
            <span class="hidden sm:inline">SEO & Open Graph</span>
        </a>
        <a href="/performance" class="flex items-center gap-2 px-4 py-2 rounded-full text-[13px] whitespace-nowrap font-semibold transition-all duration-300 {page.url.pathname === '/performance' ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 shadow-sm border border-emerald-100 dark:border-emerald-500/20' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 border border-transparent'}">
            <BarChart3 size={14} />
            <span class="hidden sm:inline">Performance</span>
        </a>
        <a href="/sitemap" class="flex items-center gap-2 px-4 py-2 rounded-full text-[13px] whitespace-nowrap font-semibold transition-all duration-300 {page.url.pathname === '/sitemap' ? 'bg-amber-50 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 shadow-sm border border-amber-100 dark:border-amber-500/20' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 border border-transparent'}">
            <Map size={14} />
            <span class="hidden sm:inline">Sitemap</span>
        </a>
        <a href="/security" class="flex items-center gap-2 px-4 py-2 rounded-full text-[13px] whitespace-nowrap font-semibold transition-all duration-300 {page.url.pathname === '/security' ? 'bg-red-50 dark:bg-red-500/20 text-red-700 dark:text-red-300 shadow-sm border border-red-100 dark:border-red-500/20' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 border border-transparent'}">
            <ShieldCheck size={14} />
            <span class="hidden sm:inline">Security</span>
        </a>
        <a href="/broken-link" class="flex items-center gap-2 px-4 py-2 rounded-full text-[13px] whitespace-nowrap font-semibold transition-all duration-300 {page.url.pathname === '/broken-link' ? 'bg-pink-50 dark:bg-pink-500/20 text-pink-700 dark:text-pink-300 shadow-sm border border-pink-100 dark:border-pink-500/20' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 border border-transparent'}">
            <Unlink size={14} />
            <span class="hidden sm:inline">404 Scanner</span>
        </a>
        <a href="/schema" class="flex items-center gap-2 px-4 py-2 rounded-full text-[13px] whitespace-nowrap font-semibold transition-all duration-300 {page.url.pathname === '/schema' ? 'bg-cyan-50 dark:bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 shadow-sm border border-cyan-100 dark:border-cyan-500/20' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 border border-transparent'}">
            <BrainCircuit size={14} />
            <span class="hidden sm:inline">Schema</span>
        </a>
    </nav>
    
    <!-- Theme Toggle Button -->
    <button onclick={toggleTheme} class="p-3 bg-white/90 dark:bg-[#18181b]/90 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-full shadow-xl text-slate-600 dark:text-slate-300 hover:scale-105 active:scale-95 transition-all duration-300">
        {#if isDark}
            <Sun size={20} class="text-amber-400" />
        {:else}
            <Moon size={20} class="text-indigo-500" />
        {/if}
    </button>
</div>

{@render children()}

<style>
    .custom-scrollbar-hide::-webkit-scrollbar {
        display: none;
    }
    .custom-scrollbar-hide {
        -ms-overflow-style: none;
        scrollbar-width: none;
    }
</style>
