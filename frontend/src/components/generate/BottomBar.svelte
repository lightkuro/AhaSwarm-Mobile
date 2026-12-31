<script lang="ts">
    import { ui, type BottomTab } from '../../lib/state/ui.svelte';
    import { bottomTabs } from '../../lib/state/bottomTabs';
    import { Tabs, reducedMotion } from '../ui';
    import { swipe, type SwipeInfo } from '../../lib/util/swipe';
    import ModelBar from './ModelBar.svelte';
    import GenerateControls from './GenerateControls.svelte';
    import ToolsPanel from './ToolsPanel.svelte';
    import { untrack } from 'svelte';
    import { lazy } from '../../lib/util/lazy';

    const loadHistory = lazy(() => import('../history/HistoryPage.svelte'));
    const loadPresets = lazy(() => import('../presets/PresetsPage.svelte'));
    const loadModels = lazy(() => import('../models/ModelsPage.svelte'));
    $effect(() => {
        if (ui.page !== 'generate') return;
        const go = () => { loadHistory(); loadPresets(); loadModels(); };
        if (typeof requestIdleCallback === 'function') {
            const id = requestIdleCallback(go, { timeout: 1500 });
            return () => cancelIdleCallback(id);
        }
        const t = window.setTimeout(go, 400);
        return () => clearTimeout(t);
    });

    const tabs = $derived(bottomTabs());
    $effect(() => {
        if (!tabs.some(t => t.id === ui.bottomTab)) {
            ui.showBottom(tabs[0]?.id ?? 'presets');
        }
    });
    // desktop order: model bar (Model / presets / LoRAs / Generate) → tab row → content. mobile shows the content only; MobileDock owns the rest
    let { onopen, onclose, ondrag, ondragend, open = false, dragging = false, openHeight = 0, stripEl = $bindable() }: { onopen?: () => void; onclose?: () => void; ondrag?: (info: SwipeInfo) => void; ondragend?: (info: SwipeInfo) => void; open?: boolean; dragging?: boolean; openHeight?: number; stripEl?: HTMLDivElement } = $props();

    // keep the current tab and the previous one
    let held = $state<BottomTab[]>([]);
    let opened = false;
    let wasClosed = false;
    let sawBusy = false;
    function hold(tab: BottomTab) {
        held = [tab, ...held.filter((t) => t !== tab)].slice(0, 2);
    }
    // mobile: let the tab switch paint before the heavy grid mounts
    function afterPaint(fn: () => void) {
        let raf2 = 0;
        const raf1 = requestAnimationFrame(() => { raf2 = requestAnimationFrame(fn); });
        return () => {
            cancelAnimationFrame(raf1);
            cancelAnimationFrame(raf2);
        };
    }
    // tablet and desktop: mount after the drawer has finished opening
    const OPEN_ANIM_MS = 210;
    function afterOpen(fn: () => void) {
        let raf = 0;
        const to = window.setTimeout(() => {
            raf = requestAnimationFrame(fn);
        }, reducedMotion() ? 0 : OPEN_ANIM_MS);
        return () => {
            clearTimeout(to);
            cancelAnimationFrame(raf);
        };
    }
    // tablet: mount the current tab while closed (hidden) once idle, so the first open does not build it
    let warm = $state(false);
    $effect(() => {
        if (!ui.tablet || ui.page !== 'generate') return;
        const go = () => (warm = true);
        if (typeof requestIdleCallback === 'function') {
            const id = requestIdleCallback(go, { timeout: 3000 });
            return () => cancelIdleCallback(id);
        }
        const t = window.setTimeout(go, 800);
        return () => clearTimeout(t);
    });
    $effect(() => {
        const tab = ui.bottomTab;
        const isOpen = open;
        const busy = dragging;
        const warmed = warm;
        return untrack(() => {
            if (!isOpen) {
                opened = false;
                wasClosed = true;
                sawBusy = false;
                if (ui.tablet && warmed && !held.includes(tab)) hold(tab);
                return;
            }
            // desktop starts open, so only defer mounting after the drawer has been closed
            const defer = ui.mobile || wasClosed;
            if (held.includes(tab) || opened || !defer) {
                hold(tab);
                opened = true;
                return;
            }
            if (busy) {
                sawBusy = true;
                return;
            }
            if (sawBusy) {
                hold(tab);
                opened = true;
                sawBusy = false;
                return;
            }
            return (ui.mobile ? afterPaint : afterOpen)(() => {
                if (!open) {
                    return;
                }
                hold(tab);
                opened = true;
            });
        });
    });
</script>

<section class="bottom" class:open style:min-height={(open || held.length > 0) && openHeight > 0 ? `${openHeight}px` : undefined} aria-label="Browsers">
    {#if !ui.mobile}
        <div class="strip" bind:this={stripEl} use:swipe={{ only: 'y', onmove: ondrag, onend: ondragend, enabled: ui.tablet && !!ondrag }}>
            <div class="strip-main">
                <ModelBar />
                <!-- svelte-ignore a11y_no_static_element_interactions, a11y_click_events_have_key_events (clicks bubble from the tabs, which have their own keyboard handling) -->
                <div class="tabs" onclick={(e) => {
                    // only a tab toggles the drawer: clicks on the bar's empty space do nothing
                    const tab = (e.target as HTMLElement | null)?.closest('[role=tab]');
                    if (!tab) return;
                    if (tab.getAttribute('aria-selected') === 'true' && open) { onclose?.(); } else { onopen?.(); }
                }}><Tabs {tabs} value={ui.bottomTab} onchange={(id: string) => { ui.showBottom(id as BottomTab); onopen?.(); }} label="Browser" /></div>
            </div>
            <div class="gen"><GenerateControls /></div>
        </div>
    {/if}
    <div class="content" use:swipe={{ only: 'y', overscroll: 'top', onmove: ondrag, onend: ondragend, enabled: open && ui.tablet && !!ondrag }} inert={!open}>
        {#each held as tab (tab)}
            <div class="hold" class:on={tab === ui.bottomTab} inert={tab !== ui.bottomTab || !open}>
                {#if tab === 'history'}
                    {#await loadHistory() then HistoryPage}<HistoryPage />{/await}
                {:else if tab === 'presets'}
                    {#await loadPresets() then PresetsPage}<PresetsPage />{/await}
                {:else if tab === 'tools'}
                    <ToolsPanel />
                {:else}
                    {#await loadModels() then ModelsPage}<ModelsPage subtype={tab} />{/await}
                {/if}
            </div>
        {/each}
    </div>
</section>

<style>
    .bottom { display: flex; flex-direction: column; height: 100%; min-height: 0; }
    .strip { flex: none; display: flex; align-items: stretch; }
    .strip-main { flex: 1 1 auto; min-width: 0; }
    .gen { flex: none; display: flex; align-items: stretch; padding: var(--space-1) var(--space-2) var(--space-1) 0; }
    .gen :global(.gc) { height: 100%; }
    .gen :global(.gc .btn), .gen :global(.gc .ui-group-btns), .gen :global(.gc .ctl) { height: 100%; }
    .gen :global(.gc .int-btn) { width: var(--spacing-hero); }
    .tabs { padding: 0 var(--space-2) var(--space-1); }
    .content { flex: 1; min-height: 0; min-width: 0; overflow: hidden; overscroll-behavior-x: none; position: relative; }
    .hold { height: 100%; min-height: 0; min-width: 0; overflow: hidden; }
    .hold:not(.on) { visibility: hidden; position: absolute; inset: 0; pointer-events: none; content-visibility: hidden; }
    .bottom:not(.open) .content { content-visibility: hidden; }
    @media (max-width: 768px) {
        .bottom:not(.open) .content { visibility: hidden; pointer-events: none; content-visibility: hidden; }
        .bottom.open .content { background: var(--color-panel); overflow-x: hidden; overscroll-behavior: contain; overscroll-behavior-x: none; touch-action: pan-y; }
        .bottom.open .content :global(.list), .bottom.open .content :global(.tree) { overflow-x: hidden; overscroll-behavior-x: none; }
    }
</style>
