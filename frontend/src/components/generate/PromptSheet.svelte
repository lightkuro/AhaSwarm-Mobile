<script lang="ts">
    import { tick } from 'svelte';
    import { ui } from '../../lib/state/ui.svelte';
    import { gen } from '../../lib/state/gen.svelte';
    import { paramState } from '../../lib/state/params.svelte';
    import { toolState } from '../../lib/state/tools.svelte';
    import { promptDock } from '../../lib/state/promptdock.svelte';
    import { hasPermission } from '../../lib/api/swarm';
    import { Button, portal } from '../ui';
    import PromptBox from './PromptBox.svelte';

    const canGenerate = hasPermission('basic_image_generation');
    function close() {
        ui.promptSheet = false;
    }
    function generate() {
        close();
        if (toolState.runnable) {
            toolState.run();
        }
        else {
            gen.generate();
        }
    }
    // the ios keyboard's own Done only blurs the field: with no tap on the page behind it, that closes the sheet too
    let sheet = $state<HTMLDivElement>();
    $effect(() => {
        const el = sheet;
        if (!el || typeof matchMedia !== 'function' || !matchMedia('(pointer: coarse)').matches) {
            return;
        }
        let tapped = 0;
        let timer = 0;
        const onDown = () => { tapped = Date.now(); };
        const onOut = (e: FocusEvent) => {
            const from = e.target as HTMLElement | null;
            if (!from?.matches?.('textarea, input') || (e.relatedTarget instanceof Node && el.contains(e.relatedTarget))) {
                return;
            }
            clearTimeout(timer);
            timer = window.setTimeout(() => {
                if (Date.now() - tapped > 700 && !document.hidden && document.hasFocus() && !el.contains(document.activeElement)) {
                    close();
                }
            }, 120);
        };
        document.addEventListener('pointerdown', onDown, true);
        el.addEventListener('focusout', onOut);
        return () => {
            clearTimeout(timer);
            document.removeEventListener('pointerdown', onDown, true);
            el.removeEventListener('focusout', onOut);
        };
    });
    $effect(() => {
        if (!ui.promptSheet) {
            return;
        }
        if (!promptDock.open) {
            promptDock.setOpen(true);
        }
        tick().then(() => document.getElementById('prompt-pos')?.focus({ preventScroll: true }));
    });
</script>

{#if ui.promptSheet}
    <!-- svelte-ignore a11y_no_static_element_interactions, a11y_click_events_have_key_events (the scrim is a pointer shortcut; Done and Escape close it too) -->
    <div class="scrim" use:portal onclick={(e) => { if (e.target === e.currentTarget) close(); }} onkeydown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } }}>
        <div class="sheet" bind:this={sheet} role="dialog" aria-modal="true" aria-label="Prompt">
            <div class="body"><PromptBox /></div>
            <div class="foot">
                <Button onclick={close}>Done</Button>
                {#if canGenerate}<Button variant="primary" disabled={!paramState.loaded} onclick={generate}>Generate</Button>{/if}
            </div>
        </div>
    </div>
{/if}

<style>
    /* top-anchored: the software keyboard covers the bottom of the screen, never the field */
    .scrim { position: fixed; top: var(--app-top, 0px); left: 0; right: 0; bottom: 0; z-index: 35; background: rgb(0 0 0 / 0.5); animation: scrim-in 160ms ease-out; }
    .sheet { display: flex; flex-direction: column; max-height: min(70dvh, 100%); background: var(--color-bg); box-shadow: var(--shadow-float); animation: sheet-in 200ms cubic-bezier(0.23, 1, 0.32, 1); }
    .body { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; }
    .foot { flex: none; display: flex; gap: var(--space-2); padding: var(--space-2) var(--space-3) var(--space-3); }
    .foot > :global(*) { flex: 1; }
    @keyframes scrim-in { from { opacity: 0; } }
    @keyframes sheet-in { from { transform: translateY(-12px); opacity: 0; } }
    @media (prefers-reduced-motion: reduce) {
        .scrim, .sheet { animation: none; }
    }
</style>
