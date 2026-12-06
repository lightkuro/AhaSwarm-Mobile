<script lang="ts">
    import { untrack } from 'svelte';
    import ParamPanel from '../params/ParamPanel.svelte';
    import CurrentImage from './CurrentImage.svelte';
    import BatchPanel from './BatchPanel.svelte';
    import BottomBar from './BottomBar.svelte';
    import MobileDock, { type MobileTab } from './MobileDock.svelte';
    import PromptSheet from './PromptSheet.svelte';
    import ScreenPanel from '../layout/ScreenPanel.svelte';
    import LChevronLeft from '@lucide/svelte/icons/chevron-left';
    import LChevronRight from '@lucide/svelte/icons/chevron-right';
    import LChevronDown from '@lucide/svelte/icons/chevron-down';
    import LWrench from '@lucide/svelte/icons/wrench';
    import { ui, type BottomTab } from '../../lib/state/ui.svelte';
    import { gen } from '../../lib/state/gen.svelte';
    import { imageToolItems } from '../../lib/state/imageTools';
    import { imageActionOn } from '../../lib/state/imageMenu';
    import { Icon, Menu, portal, type MenuItem } from '../ui';
    import { swipe, type SwipeInfo } from '../../lib/util/swipe';

    const tab = $derived<MobileTab>(ui.paramsOpen ? 'params' : ui.batchOpen ? 'output' : ui.bottomOpen ? (ui.bottomTab === 'history' ? 'history' : 'more') : 'image');

    function show(next: MobileTab, browser?: BottomTab) {
        ui.promptSheet = false;
        ui.paramsOpen = next === 'params';
        ui.batchOpen = next === 'output';
        if (next === 'history') {
            ui.showBottom('history');
        }
        else if (browser) {
            ui.showBottom(browser);
        }
        ui.bottomOpen = next === 'history' || next === 'more';
    }

    // ui.openBottom(tab) from anywhere (Add LoRA, View In History) lands on that browser
    let seenOpenReq = ui.bottomOpenReq;
    $effect(() => {
        const req = ui.bottomOpenReq;
        if (req !== seenOpenReq) {
            seenOpenReq = req;
            untrack(() => show(ui.bottomTab === 'history' ? 'history' : 'more'));
        }
    });

    $effect(() => {
        if (ui.page !== 'generate') {
            untrack(() => {
                ui.paramsOpen = false;
                ui.batchOpen = false;
                ui.promptSheet = false;
            });
        }
    });

    // with no image on screen there is room for the editor and compare entry points
    const idle = $derived(!gen.current && !(gen.livePreview && gen.running.length));
    const toolItems = $derived<MenuItem[]>(imageToolItems().filter(t => (t.id === 'compare' ? imageActionOn('compare') : imageActionOn('edit'))));

    let dockEl = $state<HTMLDivElement>();
    $effect(() => {
        const dock = dockEl;
        if (!dock) {
            return;
        }
        const update = () => document.documentElement.style.setProperty('--dock-h', `${dock.offsetHeight}px`);
        const ro = new ResizeObserver(update);
        ro.observe(dock);
        update();
        return () => {
            ro.disconnect();
            document.documentElement.style.removeProperty('--dock-h');
        };
    });

    let warm = $state(false);
    $effect(() => {
        if (ui.page !== 'generate') {
            return;
        }
        const go = () => { warm = true; };
        if (typeof requestIdleCallback === 'function') {
            const id = requestIdleCallback(go);
            return () => cancelIdleCallback(id);
        }
        const t = setTimeout(go, 200);
        return () => clearTimeout(t);
    });

    const SNAP = 180;
    const FLING = 0.3;
    const SNAP_PX = 40;
    const SNAP_FRAC = 0.15;
    const reduce = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

    type Sheet = 'params' | 'batch';
    let midAxis = $state<Sheet | null>(null);
    let sheetWhich = $state<Sheet | null>(null);
    let sheetShift = $state<number | null>(null);
    let sheetDrag = $state(false);
    let snapTimer = 0;

    const sheetOff = (which: Sheet) => (which === 'params' ? -100 : 100);
    const panelW = () => document.documentElement.clientWidth || window.innerWidth;
    const setOpen = (which: Sheet, open: boolean) => {
        if (which === 'params') {
            ui.paramsOpen = open;
        }
        else {
            ui.batchOpen = open;
        }
    };

    function wantOpen(progress: number, vOpen: number, startedOpen = false) {
        if (Math.abs(vOpen) >= FLING) {
            return vOpen > 0;
        }
        const w = panelW();
        const movedPx = (progress - (startedOpen ? 1 : 0)) * w;
        const need = Math.min(SNAP_PX, w * SNAP_FRAC);
        if (Math.abs(movedPx) >= need) {
            return movedPx > 0;
        }
        return startedOpen;
    }

    function progressOf(which: Sheet, dx: number, startedOpen = false) {
        const moved = (which === 'params' ? dx : -dx) / panelW();
        return Math.min(1, Math.max(0, (startedOpen ? 1 : 0) + moved));
    }

    function track(which: Sheet, progress: number) {
        sheetWhich = which;
        sheetDrag = true;
        sheetShift = sheetOff(which) * (1 - progress);
    }

    function settle(which: Sheet, progress: number, vOpen: number, startedOpen = false) {
        sheetWhich = which;
        sheetDrag = false;
        const open = wantOpen(progress, vOpen, startedOpen);
        if (reduce()) {
            sheetShift = null;
            sheetWhich = null;
            setOpen(which, open);
            return;
        }
        sheetShift = open ? 0 : sheetOff(which);
        if (open) {
            setOpen(which, true);
        }
        clearTimeout(snapTimer);
        snapTimer = window.setTimeout(() => {
            if (!open) {
                setOpen(which, false);
            }
            sheetShift = null;
            sheetWhich = null;
        }, SNAP);
    }

    function onMidMove(info: SwipeInfo) {
        if (!midAxis) {
            if (info.dir === 'right') {
                midAxis = 'params';
            }
            else if (info.dir === 'left') {
                midAxis = 'batch';
            }
            else {
                return;
            }
        }
        if (reduce()) {
            return;
        }
        setOpen(midAxis, true);
        track(midAxis, progressOf(midAxis, info.dx));
    }

    function onMidEnd(info: SwipeInfo) {
        const which = midAxis;
        midAxis = null;
        if (!which) {
            return;
        }
        settle(which, progressOf(which, info.dx), which === 'params' ? info.vx : -info.vx);
    }

    const dragOf = (which: Sheet) => (info: SwipeInfo) => {
        if (!reduce()) {
            track(which, progressOf(which, info.dx, true));
        }
    };
    const dragEndOf = (which: Sheet) => (info: SwipeInfo) => settle(which, progressOf(which, info.dx, true), which === 'params' ? info.vx : -info.vx, true);
</script>

<div class="mg">
    <div class="mid" use:swipe={{ onmove: onMidMove, onend: onMidEnd, only: 'x' }}>
        <CurrentImage />
        <!-- the swipes have no other sign on screen: each edge tab opens the same sheet -->
        <button type="button" class="edge left" aria-label="Open Parameters" onclick={() => show('params')}><Icon icon={LChevronRight} /></button>
        <button type="button" class="edge right" aria-label="Open Output" onclick={() => show('output')}><Icon icon={LChevronLeft} /></button>
        {#if idle && toolItems.length}
            <div class="tools">
                <Menu items={toolItems} label="Image tools">
                    {#snippet trigger(p)}<button {...p} type="button" class="ctl"><Icon icon={LWrench} /><span>Image tools</span><Icon icon={LChevronDown} /></button>{/snippet}
                </Menu>
            </div>
        {/if}
    </div>
    <MobileDock {tab} onshow={show} bind:el={dockEl} />
</div>

{#if ui.page === 'generate'}
    <ScreenPanel bind:open={ui.paramsOpen} title="Parameters" side="left" instant prewarm={warm} shift={sheetWhich === 'params' ? sheetShift : null} dragging={sheetDrag && sheetWhich === 'params'} ondrag={dragOf('params')} ondragend={dragEndOf('params')}>
        <ParamPanel />
    </ScreenPanel>
    <ScreenPanel bind:open={ui.batchOpen} title="Output" side="right" instant prewarm={warm} shift={sheetWhich === 'batch' ? sheetShift : null} dragging={sheetDrag && sheetWhich === 'batch'} ondrag={dragOf('batch')} ondragend={dragEndOf('batch')}>
        <BatchPanel />
    </ScreenPanel>
    <div class="browser" class:open={ui.bottomOpen} use:portal inert={!ui.bottomOpen} aria-hidden={!ui.bottomOpen}>
        <BottomBar open={ui.bottomOpen} />
    </div>
    <PromptSheet />
{/if}

<style>
    .mg { height: 100%; min-height: 0; display: flex; flex-direction: column; }
    .mid { position: relative; flex: 1; min-height: 0; display: flex; flex-direction: column; overflow: hidden; touch-action: pan-x pan-y; }
    .edge { position: absolute; top: 50%; z-index: 3; display: flex; align-items: center; justify-content: center; width: 20px; height: 64px; margin-top: -32px; padding: 0; background: var(--color-float-btn); color: var(--color-ink-2); box-shadow: var(--shadow-float); opacity: 0.8; }
    .edge.left { left: 0; border-radius: 0 var(--radius-ui) var(--radius-ui) 0; }
    .edge.right { right: 0; border-radius: var(--radius-ui) 0 0 var(--radius-ui); }
    .edge::after { content: ''; position: absolute; top: -6px; bottom: -6px; width: 44px; }
    .edge.left::after { left: 0; }
    .edge.right::after { right: 0; }
    .edge:active { background: var(--color-active); opacity: 1; }
    .edge :global(svg) { width: 16px; height: 16px; }
    .tools { position: absolute; top: var(--space-2); right: var(--space-2); z-index: 3; }
    .tools .ctl { gap: var(--space-2); }
    .browser { position: fixed; top: var(--app-top, 0px); left: 0; right: 0; height: calc(100dvh - var(--app-top, 0px) - var(--dock-h, 0px)); z-index: 30; overflow: hidden; background: var(--color-panel); }
    .browser:not(.open) { visibility: hidden; pointer-events: none; }
</style>
