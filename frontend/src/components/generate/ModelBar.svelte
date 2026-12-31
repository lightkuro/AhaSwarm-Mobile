<script lang="ts">
    import { cleanModelName, paramState } from '../../lib/state/params.svelte';
    import { presetState } from '../../lib/state/presets.svelte';
    import { selectModel } from '../../lib/state/models';
    import LPlus from '@lucide/svelte/icons/plus';
    import { ui } from '../../lib/state/ui.svelte';
    import { api } from '../../lib/api/swarm';
    import type { ModelInfo } from '../../lib/api/types';
    import { lazy } from '../../lib/util/lazy';
    import { Button, Dropdown, Chip } from '../ui';
    import LoraBar from './LoraBar.svelte';

    let { rail = false }: { rail?: boolean } = $props();
    const modelOpts = $derived((paramState.models['Stable-Diffusion'] ?? []).map(([name]) => ({ value: cleanModelName(name), label: cleanModelName(name) })));
    // desktop: the LoRAs stay on one line that scrolls, with a fade while there is more to the right
    let lorasEl = $state<HTMLDivElement>();
    let loraFade = $state(false);
    function syncLoraFade() {
        const el = lorasEl;
        loraFade = !rail && !!el && el.scrollLeft + el.clientWidth < el.scrollWidth - 2;
    }
    $effect(() => {
        const el = lorasEl;
        if (!el) return;
        void paramState.loras.length;
        const ro = new ResizeObserver(syncLoraFade);
        ro.observe(el);
        if (el.firstElementChild) ro.observe(el.firstElementChild);
        queueMicrotask(syncLoraFade);
        return () => ro.disconnect();
    });
    const loadModelInfo = lazy(() => import('../models/ModelInfoDialog.svelte'));
    let modelInfo = $state<ModelInfo | null>(null);
    // right-click the model selector: same info modal as the models browser
    async function openModelInfo(e: MouseEvent) {
        if (ui.mobile) {
            return;
        }
        e.preventDefault();
        const name = paramState.values['model'];
        if (!name) {
            return;
        }
        try {
            modelInfo = (await api.describeModel(name)).model;
        }
        catch (e) {
            ui.error(e);
        }
    }
</script>

<div class="mb" class:rail role="group" aria-label="Model and presets">
    <span class="lbl">Model:</span>
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div class="model" oncontextmenu={openModelInfo}>
        <Dropdown searchable id="model-select" ariaLabel="Model" options={modelOpts} value={paramState.values['model']} placeholder="Select a model…"
            onchange={(v: string) => selectModel(v)} />
    </div>
    {#if rail && paramState.byId['loras']}<Button icon={LPlus} title="Add a LoRA" onclick={() => ui.pick('LoRA')}>LoRA</Button>{/if}
    {#if presetState.current.length}
        <div class="chips" role="group" aria-label="Current presets">
            {#each presetState.current as title (title)}
                <Chip label={title} removeLabel="Remove preset {title}" onremove={() => presetState.toggle(title)} />
            {/each}
        </div>
    {/if}
    {#if !rail || paramState.loras.length}<div class="loras" class:fade={loraFade} bind:this={lorasEl} onscroll={syncLoraFade}><LoraBar add={!rail} /></div>{/if}
</div>

{#if modelInfo}
    {#await loadModelInfo() then ModelInfoDialog}<ModelInfoDialog model={modelInfo} subtype="Stable-Diffusion" onclose={() => (modelInfo = null)} />{/await}
{/if}

<style>
    .mb { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-2); padding: var(--space-1) var(--space-2); }
    .model { width: 260px; max-width: 100%; }
    .lbl { white-space: nowrap; font-size: var(--font-size-sm); }
    .chips { display: flex; flex-wrap: wrap; gap: var(--space-1); }
    .loras { flex: 1 1 140px; min-width: 0; }
    .mb:not(.rail) .loras { overflow-x: auto; overflow-y: hidden; overscroll-behavior-x: contain; scrollbar-width: none; }
    .mb:not(.rail) .loras.fade { -webkit-mask-image: linear-gradient(to right, #000 calc(100% - 24px), transparent); mask-image: linear-gradient(to right, #000 calc(100% - 24px), transparent); }
    .mb:not(.rail) .loras > :global(.loras) { flex-wrap: nowrap; }
    .mb:not(.rail) .loras :global(.lora) { flex: none; max-width: none; }
    .rail { padding: var(--space-1) var(--space-3); }
    .rail .model { flex: 1 1 120px; width: auto; min-width: 0; }
    .rail .chips { flex: 1 1 100%; }
    .rail .loras { flex: 1 1 100%; }
</style>
