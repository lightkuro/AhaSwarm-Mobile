<script lang="ts">
    import { cleanModelName, paramState } from '../../lib/state/params.svelte';
    import { presetState } from '../../lib/state/presets.svelte';
    import { selectModel } from '../../lib/state/models';
    import LPlus from '@lucide/svelte/icons/plus';
    import { ui } from '../../lib/state/ui.svelte';
    import { Button, Dropdown, Chip } from '../ui';
    import LoraBar from './LoraBar.svelte';

    let { rail = false }: { rail?: boolean } = $props();
    const modelOpts = $derived((paramState.models['Stable-Diffusion'] ?? []).map(([name]) => ({ value: cleanModelName(name), label: cleanModelName(name) })));
</script>

<div class="mb" class:rail role="group" aria-label="Model and presets">
    <span class="lbl">Model:</span>
    <div class="model">
        <Dropdown searchable id="model-select" ariaLabel="Model" options={modelOpts} value={paramState.values['model']} placeholder="Select a model…"
            onchange={(v: string) => selectModel(v)} />
    </div>
    {#if rail && paramState.byId['loras']}<Button icon={LPlus} title="Add a LoRA" onclick={() => ui.openBottom('LoRA')}>LoRA</Button>{/if}
    {#if presetState.current.length}
        <div class="chips" role="group" aria-label="Current presets">
            {#each presetState.current as title (title)}
                <Chip label={title} removeLabel="Remove preset {title}" onremove={() => presetState.toggle(title)} />
            {/each}
        </div>
    {/if}
    {#if !rail || paramState.loras.length}<div class="loras"><LoraBar add={!rail} /></div>{/if}
</div>

<style>
    .mb { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-2); padding: var(--space-1) var(--space-2); }
    .model { width: 260px; max-width: 100%; }
    .lbl { white-space: nowrap; font-size: var(--font-size-sm); }
    .chips { display: flex; flex-wrap: wrap; gap: var(--space-1); }
    .loras { flex: 1 1 140px; min-width: 0; }
    .rail { padding: var(--space-1) var(--space-3); }
    .rail .model { flex: 1 1 120px; width: auto; min-width: 0; }
    .rail .chips { flex: 1 1 100%; }
    .rail .loras { flex: 1 1 100%; }
</style>
