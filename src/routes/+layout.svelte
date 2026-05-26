<script lang="ts">
    import "./layout.css";
    import favicon from "$lib/assets/favicon.svg";
    import {
        BarChart3,
        Search,
        Sun,
        Moon,
        Map,
        ShieldCheck,
        Unlink,
        BrainCircuit,
    } from "@lucide/svelte";
    import { page } from "$app/state";
    import { onMount } from "svelte";

    let { children } = $props();
    let isDark = $state(true);

    onMount(() => {
        // Cek localStorage atau system preference
        if (
            localStorage.theme === "dark" ||
            (!("theme" in localStorage) &&
                window.matchMedia("(prefers-color-scheme: dark)").matches)
        ) {
            isDark = true;
            document.documentElement.classList.add("dark");
        } else {
            isDark = false;
            document.documentElement.classList.remove("dark");
        }
    });

    function toggleTheme() {
        isDark = !isDark;
        if (isDark) {
            document.documentElement.classList.add("dark");
            localStorage.theme = "dark";
        } else {
            document.documentElement.classList.remove("dark");
            localStorage.theme = "light";
        }
    }
</script>

<svelte:head>
    <link rel="icon" href={favicon} />
    <link
        href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap"
        rel="stylesheet"
    />
    <meta property="og:image" content="{page.url.origin}/og-image.png" />
    <meta name="twitter:image" content="{page.url.origin}/og-image.png" />
</svelte:head>

<!-- Global Navbar -->
<div
    class="fixed top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-4 w-[95vw] max-w-fit"
>
    <nav
        class="flex items-center gap-1 p-1 bg-white/90 dark:bg-[#18181b]/90 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-full shadow-xl dark:shadow-2xl transition-colors duration-500 overflow-x-auto custom-scrollbar-hide"
    >
        <a
            href="/"
            class="flex items-center gap-2 px-4 py-2 rounded-full text-[13px] whitespace-nowrap font-semibold transition-all duration-300 {page
                .url.pathname === '/'
                ? 'bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 shadow-sm border border-indigo-100 dark:border-indigo-500/20'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 border border-transparent'}"
        >
            <Search size={14} />
            <span class="hidden sm:inline">SEO & Open Graph</span>
        </a>
        <a
            href="/performance"
            class="flex items-center gap-2 px-4 py-2 rounded-full text-[13px] whitespace-nowrap font-semibold transition-all duration-300 {page
                .url.pathname === '/performance'
                ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 shadow-sm border border-emerald-100 dark:border-emerald-500/20'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 border border-transparent'}"
        >
            <BarChart3 size={14} />
            <span class="hidden sm:inline">Performance</span>
        </a>
        <a
            href="/sitemap"
            class="flex items-center gap-2 px-4 py-2 rounded-full text-[13px] whitespace-nowrap font-semibold transition-all duration-300 {page
                .url.pathname === '/sitemap'
                ? 'bg-amber-50 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 shadow-sm border border-amber-100 dark:border-amber-500/20'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 border border-transparent'}"
        >
            <Map size={14} />
            <span class="hidden sm:inline">Sitemap</span>
        </a>
        <a
            href="/security"
            class="flex items-center gap-2 px-4 py-2 rounded-full text-[13px] whitespace-nowrap font-semibold transition-all duration-300 {page
                .url.pathname === '/security'
                ? 'bg-red-50 dark:bg-red-500/20 text-red-700 dark:text-red-300 shadow-sm border border-red-100 dark:border-red-500/20'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 border border-transparent'}"
        >
            <ShieldCheck size={14} />
            <span class="hidden sm:inline">Security</span>
        </a>
        <a
            href="/broken-link"
            class="flex items-center gap-2 px-4 py-2 rounded-full text-[13px] whitespace-nowrap font-semibold transition-all duration-300 {page
                .url.pathname === '/broken-link'
                ? 'bg-pink-50 dark:bg-pink-500/20 text-pink-700 dark:text-pink-300 shadow-sm border border-pink-100 dark:border-pink-500/20'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 border border-transparent'}"
        >
            <Unlink size={14} />
            <span class="hidden sm:inline">404 Scanner</span>
        </a>
        <a
            href="/schema"
            class="flex items-center gap-2 px-4 py-2 rounded-full text-[13px] whitespace-nowrap font-semibold transition-all duration-300 {page
                .url.pathname === '/schema'
                ? 'bg-cyan-50 dark:bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 shadow-sm border border-cyan-100 dark:border-cyan-500/20'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 border border-transparent'}"
        >
            <BrainCircuit size={14} />
            <span class="hidden sm:inline">Schema</span>
        </a>
    </nav>

    <!-- Theme Toggle Button -->
    <button
        onclick={toggleTheme}
        aria-label="Toggle Dark Mode"
        class="p-3 bg-white/90 dark:bg-[#18181b]/90 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-full shadow-xl text-slate-600 dark:text-slate-300 hover:scale-105 active:scale-95 transition-all duration-300"
    >
        {#if isDark}
            <Sun size={20} class="text-amber-400" />
        {:else}
            <Moon size={20} class="text-indigo-500" />
        {/if}
    </button>
</div>

<div class="flex flex-col min-h-screen">
    <div class="flex-grow">
        {@render children()}
    </div>

    <!-- Footer -->
    <footer
        class="py-8 border-t border-slate-200 dark:border-white/5 bg-white/90 dark:bg-[#18181b]/90 backdrop-blur-xl relative z-10 transition-colors duration-500"
    >
        <div
            class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4"
        >
            <p
                class="text-[13px] font-medium text-slate-500 dark:text-slate-400"
            >
                &copy; {new Date().getFullYear()} OptiWeb. Built with
                <span class="text-red-500 animate-pulse inline-block">♥</span>
                by
                <span class="font-bold text-slate-700 dark:text-slate-200"
                    >Hendika</span
                >.
            </p>
            <div class="flex items-center gap-6">
                <a
                    href="https://github.com/hendikaseptio"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                    aria-label="GitHub"
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        ><path
                            d="M15 22v-4a4.8 4.8 0 0 0-1-3.2c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"
                        /><path d="M9 18c-4.51 2-5-2-7-2" /></svg
                    >
                </a>
                <a
                    href="https://www.facebook.com/hendikaseptiowebdev/"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="text-slate-400 hover:text-blue-600 transition-colors"
                    aria-label="Facebook"
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        ><path
                            d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"
                        /></svg
                    >
                </a>
                <a
                    href="https://www.youtube.com/channel/UCXlPnIaAICm6VCeI5y1qrNA"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="text-slate-400 hover:text-red-500 transition-colors"
                    aria-label="Youtube"
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        ><path
                            d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"
                        /><path d="m10 15 5-3-5-3z" /></svg
                    >
                </a>
                <a
                    href="https://instagram.com/hendika_septio?igshid=15p5tky40lvh0"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="text-slate-400 hover:text-pink-500 transition-colors"
                    aria-label="Instagram"
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        ><rect
                            width="20"
                            height="20"
                            x="2"
                            y="2"
                            rx="5"
                            ry="5"
                        /><path
                            d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"
                        /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg
                    >
                </a>
            </div>
        </div>
    </footer>
</div>

<style>
    .custom-scrollbar-hide::-webkit-scrollbar {
        display: none;
    }
    .custom-scrollbar-hide {
        -ms-overflow-style: none;
        scrollbar-width: none;
    }
</style>
