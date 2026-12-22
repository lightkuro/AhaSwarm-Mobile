<script lang="ts">
    import LX from '@lucide/svelte/icons/x';
    import LChevronLeft from '@lucide/svelte/icons/chevron-left';
    import LChevronRight from '@lucide/svelte/icons/chevron-right';
    import LEye from '@lucide/svelte/icons/eye';
    import LEyeOff from '@lucide/svelte/icons/eye-off';
    import { ui } from '../../lib/state/ui.svelte';
    import { gen } from '../../lib/state/gen.svelte';
    import { imgNav } from '../../lib/state/imgNav.svelte';
    import { standIn } from '../../lib/util/standIn.svelte';
    import { resolveUrl } from '../../lib/api/client';
    import { fileName, mediaType } from '../../lib/util/metadata';
    import { attachPanZoom, centerPoint, resetView, setZoom, type Viewport } from '../../lib/util/viewport';
    import { portal, VideoPlayer } from '../ui';
    import ImageActions from './ImageActions.svelte';

    const item = $derived(ui.fullView);
    const at = $derived(imgNav.around(item?.src));
    const idx = $derived(at?.i ?? -1);
    const shown = standIn(() => (item ? resolveUrl(item.src) : ''), () => (item && gen.current?.src === item.src ? gen.current.thumb : undefined));
    let img: HTMLImageElement | undefined = $state();
    let stage: HTMLDivElement | undefined = $state();
    const v: Viewport = $state({ zoom: 1, panX: 0, panY: 0, viewW: 0, viewH: 0, width: 0, height: 0 });
    let anim = $state(false), moved = false, tap = 0, start = { x: 0, y: 0 };
    // phone: a sideways drag on the picture at rest pages through its list
    let downs = 0, rest = false, enter = $state(0);
    // a touch double tap already toggled the zoom: the dblclick some browsers add must not undo it
    let zoomedAt = -1e9;
    // phone: the arrows are slim, leave while the picture is zoomed or moved, and fade when nothing is touched
    const IDLE_MS = 5000;
    let idle = $state(false), idleTimer = 0;
    const atRest = $derived(v.zoom === 1 && !v.panX && !v.panY);
    function wake() {
        idle = false;
        clearTimeout(idleTimer);
        idleTimer = window.setTimeout(() => (idle = true), IDLE_MS);
    }
    $effect(() => {
        if (!item || !free) return;
        void item.src;
        wake();
        return () => clearTimeout(idleTimer);
    });
    const PAGE_PX = 56;
    let buttons = $state(true);
    // phone: the picture moves and shrinks freely, so any part of it can be brought clear of the buttons
    const free = $derived(ui.mobile);

    function reset() { resetView(v); }
    function close() { ui.fullView = null; }
    function constrain() {
        if (!img || !stage) return;
        if (!free && v.zoom <= 1) { reset(); return; }
        const slack = free ? 0.5 : 0;
        const lx = Math.max(0, (img.offsetWidth * v.zoom - stage.clientWidth) / 2) + stage.clientWidth * slack;
        const ly = Math.max(0, (img.offsetHeight * v.zoom - stage.clientHeight) / 2) + stage.clientHeight * slack;
        v.panX = Math.max(-lx, Math.min(lx, v.panX));
        v.panY = Math.max(-ly, Math.min(ly, v.panY));
    }
    function toggleZoom(e: { clientX: number; clientY: number }) {
        if (!stage) return;
        anim = true;
        if (v.zoom > 1 || (free && (v.zoom < 1 || v.panX || v.panY))) reset();
        else { setZoom(v, 2.5, centerPoint(stage, e), 1, 6); constrain(); }
    }
    function step(d: number, slide = false) {
        if (imgNav.step(d)) { enter = slide ? d : 0; anim = false; reset(); }
    }
    function drop(e: PointerEvent) {
        if (!rest || !at || at.list.length < 2) return;
        rest = false;
        const dx = e.clientX - start.x, dy = e.clientY - start.y;
        if (Math.abs(dx) <= Math.abs(dy) * 1.5) return;
        if (Math.abs(dx) >= PAGE_PX && imgNav.has(dx < 0 ? 1 : -1)) step(dx < 0 ? 1 : -1, true);
        else { anim = true; reset(); }
    }

    $effect(() => {
        const el = stage;
        if (!item || !el) return;
        return attachPanZoom(el, v, {
            point: e => centerPoint(el, e),
            min: 1,
            max: 6,
            canPan: vis => free || vis.zoom > 1,
            constrain,
            wheel: 'zoom',
            onStart: e => {
                wake();
                anim = false; moved = false; start = { x: e.clientX, y: e.clientY };
                rest = free && !downs && e.pointerType !== 'mouse' && v.zoom === 1 && !v.panX && !v.panY;
                downs++;
            },
            onEnd: () => { downs = Math.max(0, downs - 1); },
            onChange: e => {
                if (e instanceof WheelEvent) anim = false;
                else if (e instanceof PointerEvent && Math.abs(e.clientX - start.x) + Math.abs(e.clientY - start.y) > 6) moved = true;
            },
        });
    });
    $effect(() => {
        if (!item || !stage) return;
        const k = (e: KeyboardEvent) => {
            if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); close(); }
            else if ((e.key === 'ArrowLeft' || e.key === 'ArrowUp') && idx > 0) step(-1);
            else if ((e.key === 'ArrowRight' || e.key === 'ArrowDown') && idx !== -1) step(1);
        };
        addEventListener('keydown', k, true);
        return () => removeEventListener('keydown', k, true);
    });
    $effect(() => { void item?.src; reset(); });
</script>

{#if item}
    {@const it = item}
    <div use:portal class="viewer" role="dialog" aria-modal="true" aria-label="Image viewer: {fileName(it.src)}">
        <div class="backdrop"></div>
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <div bind:this={stage} class="stage" class:zoomed={v.zoom > 1} role="presentation"
            onpointerup={(e: PointerEvent) => {
                if (moved) drop(e);
                if (moved || e.pointerType === 'mouse') return;
                if (e.timeStamp - tap < 300) { tap = 0; zoomedAt = e.timeStamp; toggleZoom(e); }
                else tap = e.timeStamp;
            }}
            ondblclick={(e: MouseEvent) => { if (e.timeStamp - zoomedAt > 600) toggleZoom(e); }}
            onclick={(e: MouseEvent) => { if (!moved && e.target === stage) close(); }}>
            {#if mediaType(it.src) === 'video'}
                <VideoPlayer src={resolveUrl(it.src)} label={fileName(it.src)} />
            {:else}
                <!-- a fresh element per picture when paging by hand, so the old one is not left painted while the next loads -->
                {#key free ? it.src : ''}<img bind:this={img} src={shown.src} alt={fileName(it.src)} draggable="false" class:anim class:stand={shown.waiting} class:from-next={enter > 0} class:from-prev={enter < 0} style="transform: translate({v.panX}px, {v.panY}px) scale({v.zoom})" />{/key}
            {/if}
        </div>
        <div class="top">
            <div class="acts-wrap">
                {#if buttons}<ImageActions item={it} ondone={close} />{/if}
            </div>
            <button class="ctl ctl-icon btn" onclick={() => (buttons = !buttons)} aria-pressed={!buttons} aria-label={buttons ? 'Hide buttons' : 'Show buttons'} title={buttons ? 'Hide buttons' : 'Show buttons'}>{#if buttons}<LEyeOff size={20} aria-hidden="true" />{:else}<LEye size={20} aria-hidden="true" />{/if}</button>
            <button class="ctl ctl-icon btn" onclick={close} aria-label="Close (Esc)" title="Close (Esc)"><LX size={20} aria-hidden="true" /></button>
        </div>
        {#if idx !== -1 && buttons && (!free || atRest)}
            {#if idx > 0}<button class="ctl ctl-icon btn nav prev" class:slim={free} class:idle onclick={() => step(-1)} aria-label="Previous image (←)" title="Previous image (←)"><LChevronLeft size={20} aria-hidden="true" /></button>{/if}
            {#if at && idx < at.list.length - 1}<button class="ctl ctl-icon btn nav next" class:slim={free} class:idle onclick={() => step(1)} aria-label="Next image (→)" title="Next image (→)"><LChevronRight size={20} aria-hidden="true" /></button>{/if}
        {/if}
    </div>
{/if}

<style>
    .viewer { position: fixed; inset: 0; z-index: 45; isolation: isolate; display: flex; flex-direction: column; animation: vin 160ms ease-out; }
    @keyframes vin { from { opacity: 0; } }
    @media (prefers-reduced-motion: reduce) { .viewer { animation: none; } }
    .backdrop { position: absolute; inset: 0; background: var(--color-backdrop-strong); }
    .stage { position: relative; flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; overflow: hidden; padding: 5vh; touch-action: none; user-select: none; cursor: zoom-in; }
    .stage.zoomed { cursor: grab; }
    .stage img, .stage :global(.ui-video) { max-width: 100%; max-height: 100%; object-fit: contain; border-radius: var(--radius-ui); box-shadow: var(--shadow-media); }
    .stage img.anim { transition: transform 200ms ease-out; }
    .stage img.stand { width: 100%; height: 100%; }
    .stage img.from-next { animation: pin-next 180ms ease-out; }
    .stage img.from-prev { animation: pin-prev 180ms ease-out; }
    @keyframes pin-next { from { translate: 45% 0; opacity: 0.2; } }
    @keyframes pin-prev { from { translate: -45% 0; opacity: 0.2; } }
    @media (prefers-reduced-motion: reduce) { .stage img.from-next, .stage img.from-prev { animation: none; } }
    .top { position: absolute; z-index: 2; inset: 0 0 auto 0; display: flex; flex-wrap: nowrap; align-items: flex-start; gap: var(--space-2); padding: var(--space-3); pointer-events: none; }
    .top > :global(*) { pointer-events: auto; }
    .acts-wrap { flex: 1; min-width: 0; }
    .btn { z-index: 2; flex: none; flex-shrink: 0; aspect-ratio: 1; background: var(--color-raised); color: var(--color-ink); border-radius: var(--radius-ui); box-shadow: var(--shadow-float-strong); }
    .btn:hover:not(:active) { background: var(--color-hover); }
    .nav { position: absolute; top: 50%; margin-top: -16px; }
    .prev { left: var(--space-3); }
    .next { right: var(--space-3); }
    @media (max-width: 768px) { .btn { width: 44px; height: 44px; min-width: 44px; min-height: 44px; } .backdrop { background: #000; } }
    @media (pointer: coarse) { .btn { width: 44px; height: 44px; min-width: 44px; min-height: 44px; } .stage { padding: 0; } }
    /* after the size rules above: a slim tab on the screen edge, with a wider touch area than it shows */
    .nav.slim { width: 22px; min-width: 22px; height: 64px; min-height: 64px; margin-top: -32px; aspect-ratio: auto; padding: 0; background: var(--color-float-btn); color: var(--color-ink-2); box-shadow: var(--shadow-float); opacity: 0.8; transition: opacity 400ms ease; }
    .nav.slim::after { content: ''; position: absolute; top: -8px; bottom: -8px; width: 44px; }
    .prev.slim { left: 0; border-radius: 0 var(--radius-ui) var(--radius-ui) 0; }
    .next.slim { right: 0; border-radius: var(--radius-ui) 0 0 var(--radius-ui); }
    .prev.slim::after { left: 0; }
    .next.slim::after { right: 0; }
    .nav.slim.idle { opacity: 0.25; }
    .nav.slim :global(svg) { width: 16px; height: 16px; }
</style>
