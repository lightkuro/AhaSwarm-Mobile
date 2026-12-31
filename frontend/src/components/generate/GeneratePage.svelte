<script lang="ts">
    import ParamPanel from '../params/ParamPanel.svelte';
    import CurrentImage from './CurrentImage.svelte';
    import BatchPanel from './BatchPanel.svelte';
    import BottomBar from './BottomBar.svelte';
    import MobileGenerate from './MobileGenerate.svelte';
    import ImageEditorModal from '../editor/ImageEditorModal.svelte';
    import ImageCompareModal from '../compare/ImageCompareModal.svelte';
    import { ui } from '../../lib/state/ui.svelte';
    import { gen } from '../../lib/state/gen.svelte';
    import { Splitter, reducedMotion } from '../ui';
    import { swipe, type SwipeDir, type SwipeInfo } from '../../lib/util/swipe';
    import { onMount, untrack } from 'svelte';
    import { onGenerateKeys } from '../../lib/util/keys';

    let browserCollapsed = $state(false);
    let browserSize = $state<number>();
    let browserPreview = $state<number | null>(null);
    function expandBrowser() {
        if (snapDrawer) {
            if (browserCollapsed) {
                browserPreview = stripPct;
            }
            browserAnimating = true;
            browserCollapsed = false;
            ui.bottomOpen = true;
            lerpSize(DRAWER_MAX);
            return;
        }
        browserCollapsed = false;
        ui.bottomOpen = false;
    }
    function collapseBrowser() {
        browserCollapsed = true;
        ui.bottomOpen = false;
        browserAnimating = false;
    }
    function animateCollapse() {
        if (browserCollapsed) {
            return;
        }
        if (snapDrawer && !reduce()) {
            lerpSize(stripPct, collapseBrowser);
            return;
        }
        collapseBrowser();
    }
    let seenOpenReq = ui.bottomOpenReq;
    $effect(() => {
        const req = ui.bottomOpenReq;
        if (req !== seenOpenReq) {
            seenOpenReq = req;
            if (!ui.mobile) {
                untrack(expandBrowser);
            }
        }
    });
    // the browser pane collapses to the model bar + tab row instead of hiding them
    let genEl = $state<HTMLDivElement>();
    let stripEl = $state<HTMLDivElement>();
    let stripPct = $state(0);
    let genH = $state(0);

    // tablets snap the bottom drawer fully open or closed (phones have their own layout, MobileGenerate)
    const snapDrawer = $derived(ui.tablet);
    const DRAWER_MAX = 85;
    $effect(() => {
        const g = genEl, strip = stripEl;
        if (!g || !strip) {
            return;
        }
        const update = () => {
            const h = g.clientHeight;
            genH = h;
            stripPct = h > 0 ? (strip.offsetHeight / h) * 100 : 0;
        };
        const ro = new ResizeObserver(update);
        ro.observe(g);
        ro.observe(strip);
        update();
        return () => ro.disconnect();
    });
    const AVOID = '.panel, aside.batch';
    // turning a phone or resizing swaps layouts: the drawer flag means a tab on a phone, so it does not carry over
    let wasMobile = ui.mobile;
    $effect(() => {
        if (ui.mobile === wasMobile) {
            return;
        }
        wasMobile = ui.mobile;
        untrack(() => {
            cancelAnimationFrame(sizeRaf);
            browserPreview = null;
            browserAnimating = false;
            bottomDragging = false;
            ui.bottomOpen = false;
        });
    });

    // tablet: the drawer starts open like desktop, so only follow ui.bottomOpen when it changes (back button)
    let seenBottomOpen = ui.bottomOpen;
    $effect(() => {
        const open = ui.bottomOpen;
        if (open === seenBottomOpen) {
            return;
        }
        seenBottomOpen = open;
        if (ui.tablet && !open && !untrack(() => browserCollapsed)) {
            untrack(animateCollapse);
        }
    });
    // tablet drawers are either fully open (85%) or closed, even if desktop saved a smaller height
    $effect(() => {
        if (ui.tablet && !browserCollapsed && browserSize !== DRAWER_MAX) {
            browserSize = DRAWER_MAX;
        }
    });

    const SNAP = 180;
    const FLING = 0.3;
    const SNAP_PX = 40;
    const SNAP_FRAC = 0.15;
    const reduce = reducedMotion;

    let bottomFrom = 0;
    let bottomDragging = $state(false);
    let browserAnimating = $state(false);
    let splitAnimating = $state(false);
    let sizeRaf = 0;
    const drawerBusy = $derived(bottomDragging || browserAnimating || splitAnimating);

    function currentSize() {
        return browserPreview ?? browserSize ?? DRAWER_MAX;
    }

    function lerpSize(to: number, done?: () => void) {
        cancelAnimationFrame(sizeRaf);
        const from = currentSize();
        if (reduce()) {
            setDrawerSize(to);
            done?.();
            browserPreview = null;
            browserAnimating = false;
            return;
        }
        browserAnimating = true;
        browserPreview = from;
        const t0 = performance.now();
        const tick = (now: number) => {
            const t = Math.min(1, (now - t0) / SNAP);
            const e = 1 - (1 - t) ** 3;
            browserPreview = from + (to - from) * e;
            if (t < 1) {
                sizeRaf = requestAnimationFrame(tick);
            }
            else {
                setDrawerSize(to);
                done?.();
                browserPreview = null;
                browserAnimating = false;
            }
        };
        sizeRaf = requestAnimationFrame(tick);
    }

    function setDrawerSize(to: number) {
        if (ui.tablet && to >= DRAWER_MAX - 0.5) {
            browserSize = DRAWER_MAX;
        }
    }

    function beginBottom() {
        cancelAnimationFrame(sizeRaf);
        browserAnimating = false;
        bottomDragging = true;
        if (browserCollapsed) {
            browserPreview = stripPct;
            setDrawerSize(stripPct);
            browserCollapsed = false;
        }
        else if (browserPreview == null) {
            browserPreview = browserSize ?? DRAWER_MAX;
        }
        ui.bottomOpen = true;
        bottomFrom = currentSize();
    }

    function rubber(v: number, lo: number, hi: number) {
        const span = Math.max(6, (hi - lo) * 0.25);
        if (v < lo) {
            const extra = lo - v;
            return lo - extra * span / (span + extra);
        }
        if (v > hi) {
            const extra = v - hi;
            return hi + extra * span / (span + extra);
        }
        return v;
    }

    function onBottomMove(info: SwipeInfo) {
        if (reduce()) {
            return;
        }
        if (!bottomDragging) {
            beginBottom();
        }
        const delta = (info.dy / (genH || 1)) * 100;
        browserPreview = rubber(bottomFrom - delta, stripPct, DRAWER_MAX);
    }

    function onBottomEnd(info: SwipeInfo) {
        const h = genH || 1;
        const from = bottomDragging ? bottomFrom : currentSize();
        bottomDragging = false;
        const travel = Math.max(1, ((DRAWER_MAX - stripPct) / 100) * h);
        const need = Math.min(SNAP_PX, travel * SNAP_FRAC);
        const movedPx = -info.dy;
        const startedOpen = (from - stripPct) > (DRAWER_MAX - stripPct) * 0.5;
        const vOpen = -info.vy;
        let open: boolean;
        if (Math.abs(vOpen) >= FLING) {
            open = vOpen > 0;
        }
        else if (Math.abs(movedPx) >= need) {
            open = movedPx > 0;
        }
        else {
            open = startedOpen;
        }
        if (open) {
            ui.bottomOpen = true;
            browserCollapsed = false;
            lerpSize(DRAWER_MAX);
        }
        else {
            lerpSize(stripPct, () => collapseBrowser());
        }
    }

    let paramsCollapsed = $state(false);
    let paramsAnim = $state(false);
    let batchCollapsed = $state(false);
    let batchAnim = $state(false);

    // match the splitter toggle animation, which clears its own animating flag after 210ms
    function pulse(set: (v: boolean) => void) {
        set(true);
        setTimeout(() => set(false), 220);
    }

    function onParamsSwipe(d: SwipeDir) {
        if (d === 'left' && !paramsCollapsed) {
            paramsCollapsed = true;
            pulse((v) => (paramsAnim = v));
        }
    }

    function onBatchSwipe(d: SwipeDir) {
        if (d === 'right' && !batchCollapsed) {
            batchCollapsed = true;
            pulse((v) => (batchAnim = v));
        }
    }

    function onImageSwipe(d: SwipeDir) {
        if (d === 'right' && paramsCollapsed) {
            paramsCollapsed = false;
            pulse((v) => (paramsAnim = v));
        }
        else if (d === 'left' && batchCollapsed) {
            batchCollapsed = false;
            pulse((v) => (batchAnim = v));
        }
    }

    // classic currentimagehandler: arrows step the batch, ctrl+enter generates
    onMount(() => {
        const onKey = (e: KeyboardEvent) => onGenerateKeys(e, { generate: () => gen.generate(), fullscreen: !!ui.fullView });
        addEventListener('keydown', onKey);
        return () => removeEventListener('keydown', onKey);
    });
</script>

{#snippet center()}
    {#if ui.tablet}
        <div class="image" use:swipe={{ only: 'x', enabled: ui.tablet, onswipe: onImageSwipe }}><CurrentImage /></div>
    {:else}
        <div class="image"><CurrentImage /></div>
    {/if}
{/snippet}

{#snippet top()}
    <Splitter persistKey="ahaswarm.split.params" label="Resize parameters panel" defaultSize={448} min={240} max={816} unit="px" collapsible bind:collapsed={paramsCollapsed} bind:animating={paramsAnim}>
        {#snippet first()}
            {#if ui.tablet}
                <div class="side" use:swipe={{ only: 'x', enabled: ui.tablet, onswipe: onParamsSwipe }}><ParamPanel /></div>
            {:else}
                <ParamPanel />
            {/if}
        {/snippet}
        {#snippet second()}
            <Splitter persistKey="ahaswarm.split.batch" label="Resize batch panel" reverse defaultSize={336} min={120} max={900} unit="px" collapsible bind:collapsed={batchCollapsed} bind:animating={batchAnim}>
                {#snippet first()}{@render center()}{/snippet}
                {#snippet second()}
                    {#if ui.tablet}
                        <div class="side" use:swipe={{ only: 'x', enabled: ui.tablet, onswipe: onBatchSwipe }}><BatchPanel /></div>
                    {:else}
                        <BatchPanel />
                    {/if}
                {/snippet}
            </Splitter>
        {/snippet}
    </Splitter>
{/snippet}

<!-- mobile is a separate layout (docs/mobile.md); desktop and tablet: params | image | batch over the browser -->
{#if ui.mobile}
    <MobileGenerate />
{:else}
    <div class="gen" bind:this={genEl}>
        <Splitter direction="vertical" persistKey="ahaswarm.split.browser" label="Resize browser panel" dragFloor={36} reverse defaultSize={45} min={Math.max(10, stripPct + 5)} max={DRAWER_MAX} unit="%" collapsible collapseTo={stripPct} expandTo={ui.tablet ? DRAWER_MAX : undefined} paneOverflow="hidden" bind:size={browserSize} bind:collapsed={browserCollapsed} bind:preview={browserPreview} bind:animating={splitAnimating} oncollapse={(c) => { if (ui.tablet) ui.bottomOpen = !c; }} onYMove={ui.tablet ? onBottomMove : undefined} onYEnd={ui.tablet ? onBottomEnd : undefined} avoid={AVOID}>
            {#snippet first()}{@render top()}{/snippet}
            {#snippet second()}<BottomBar bind:stripEl open={!browserCollapsed} dragging={ui.tablet && drawerBusy} openHeight={ui.tablet ? Math.round((genH * DRAWER_MAX) / 100) : 0} onopen={expandBrowser} onclose={ui.tablet ? animateCollapse : collapseBrowser} ondrag={ui.tablet ? onBottomMove : undefined} ondragend={ui.tablet ? onBottomEnd : undefined} />{/snippet}
        </Splitter>
    </div>
{/if}

<ImageEditorModal />
<ImageCompareModal />

<style>
    .gen { height: 100%; min-height: 0; display: flex; flex-direction: column; }
    .gen > :global(.ui-splitter) { flex: 1; min-height: 0; }
    .image { height: 100%; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
    .side { height: 100%; min-height: 0; }
</style>
