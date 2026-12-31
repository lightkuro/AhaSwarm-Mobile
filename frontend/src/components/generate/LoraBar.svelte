<script lang="ts">
    import LPlus from '@lucide/svelte/icons/plus';
    import ChevronDown from '@lucide/svelte/icons/chevron-down';
    import { cleanModelName, LORA_CONFINEMENTS, paramState } from '../../lib/state/params.svelte';
    import { presetState } from '../../lib/state/presets.svelte';
    import { ui } from '../../lib/state/ui.svelte';
    import { api } from '../../lib/api/swarm';
    import type { ModelInfo } from '../../lib/api/types';
    import { BottomSheet, Button, Chip, Dropdown, FormRow, Menu, Slider } from '../ui';
    import { lazy } from '../../lib/util/lazy';
    import { eachKeys } from '../../lib/util/eachKeys';

    const loadInfo = lazy(() => import('../models/ModelInfoModal.svelte'));

    // add: show the Add LoRA button while the list is empty (the phone's model bar has its own)
    let { add = true }: { add?: boolean } = $props();
    const loras = $derived(paramState.loras);
    const loraKeys = $derived(eachKeys(loras, l => l.name));
    const letter = (v: number) => (LORA_CONFINEMENTS[v] === 'VideoSwap' ? 'S' : (LORA_CONFINEMENTS[v] ?? '?')[0]);
    const CONF_DESC: Record<number, string> = {
        0: 'Global - applies to every pass',
        5: 'Base - base pass only',
        1: 'Refiner - refiner/upscale pass only',
        2: 'Video - image-to-video pass only',
        3: 'VideoSwap - video swap pass only',
    };
    const confItems = (name: string, cur: number) => Object.entries(LORA_CONFINEMENTS).map(([v, l]) => ({
        label: `${letter(Number(v))} - ${CONF_DESC[Number(v)] ?? l}`, checked: Number(v) === cur, onselect: () => paramState.setLoraConfinement(name, Number(v)) }));

    // phone: one short pill per LoRA, two to a row in a list that scrolls past two rows; its controls are in a sheet
    const compact = $derived(ui.mobile);
    const shortName = (n: string) => n.split('/').pop() ?? n;
    const weightText = (w: number) => `${Math.round(Number(w) * 100) / 100}`;
    const confOptions = Object.entries(LORA_CONFINEMENTS).map(([v, l]) => ({ value: v, label: CONF_DESC[Number(v)] ?? l }));
    let editing = $state<string | null>(null);
    const cur = $derived(editing ? loras.find(l => l.name === editing) : undefined);

    let info = $state<ModelInfo | null>(null);
    async function openInfo(name: string) {
        try {
            info = (await api.describeModel(name, 'LoRA')).model;
        }
        catch (e) {
            ui.error(e);
        }
    }
    const isStarred = (m: ModelInfo) => (presetState.userData?.starred_models?.['LoRA'] ?? []).includes(m.name);
    const isActive = (m: ModelInfo) => paramState.loras.some(l => l.name === cleanModelName(m.name));
    async function toggleStar(m: ModelInfo) {
        const all = { ...(presetState.userData?.starred_models ?? {}) };
        const list = (all['LoRA'] ?? []).filter(n => n !== m.name);
        if (!isStarred(m)) list.push(m.name);
        if (list.length) all['LoRA'] = list;
        else delete all['LoRA'];
        if (presetState.userData) presetState.userData.starred_models = all;
        try {
            await api.setStarredModels(all);
        }
        catch (e) {
            ui.error(e);
        }
    }
</script>

{#if paramState.byId['loras'] && (add || loras.length)}
    <div class="loras" class:tight={compact} role="group" aria-label="Selected LoRAs">
        {#each loras as l, i (loraKeys[i])}
            {#if compact}
                <button type="button" class="pill" aria-label="{l.name}, weight {weightText(l.weight)}: settings" onclick={() => (editing = l.name)}>
                    <span class="pn">{shortName(l.name)}</span><span class="pw">{weightText(l.weight)}</span>
                </button>
            {:else}
            <span class="lora">
                <Chip label={l.name} weight={l.weight} onclick={() => openInfo(l.name)}
                    removeLabel="Remove {l.name}" onweightchange={(w: number) => paramState.setLoraWeight(l.name, Number.isFinite(w) ? w : 1)}
                    onremove={() => paramState.toggleLora(l.name)}>
                    {#snippet prefix()}
                        {#if paramState.byId['lorasectionconfinement']}
                            <Menu items={confItems(l.name, Number(l.confinement))} label="LoRA mode for {l.name}">
                                {#snippet trigger(p)}<button {...p} type="button" class="mode" title="Mode: {CONF_DESC[Number(l.confinement)] ?? LORA_CONFINEMENTS[Number(l.confinement)] ?? l.confinement} (click to change)" aria-label="LoRA mode for {l.name}: {LORA_CONFINEMENTS[Number(l.confinement)]}"><span class="mode-letter">{letter(Number(l.confinement))}</span><ChevronDown size={15} strokeWidth={2.5} aria-hidden="true" /></button>{/snippet}
                            </Menu>
                        {/if}
                    {/snippet}
                </Chip>
            </span>
            {/if}
        {/each}
        {#if add && !loras.length}<Button variant="ghost" icon={LPlus} onclick={() => ui.pick('LoRA')}>Add LoRA</Button>{/if}
    </div>
{/if}

{#if cur}
    {@const l = cur}
    <BottomSheet open title={shortName(l.name)} onclose={() => (editing = null)}>
        <div class="ls">
            <p class="path">{l.name}</p>
            <Slider label="Weight" min={-10} max={10} viewMin={0} viewMax={2} step={0.05} defaultValue={1} value={Number(l.weight)}
                oninput={(w: number) => paramState.setLoraWeight(l.name, Number.isFinite(w) ? w : 1)} onchange={(w: number) => paramState.setLoraWeight(l.name, Number.isFinite(w) ? w : 1)} />
            {#if paramState.byId['lorasectionconfinement']}
                <FormRow label="Applies to"><Dropdown ariaLabel="LoRA mode for {l.name}" options={confOptions} value={`${Number(l.confinement)}`} onchange={(v: string) => paramState.setLoraConfinement(l.name, Number(v))} /></FormRow>
            {/if}
        </div>
        {#snippet footer()}
            <Button variant="danger" onclick={() => { const n = l.name; editing = null; paramState.toggleLora(n); }}>Remove</Button>
            <Button onclick={() => { const n = l.name; editing = null; openInfo(n); }}>Details</Button>
            <Button variant="primary" onclick={() => (editing = null)}>Done</Button>
        {/snippet}
    </BottomSheet>
{/if}

{#if info}
    {#await loadInfo() then ModelInfoModal}<ModelInfoModal model={info} subtype="LoRA" starred={isStarred(info)} active={isActive(info)} actionLabel={isActive(info) ? 'Remove LoRA' : 'Add LoRA'}
        onuse={() => paramState.toggleLora(info!.name, info!)} onstar={() => toggleStar(info!)} onclose={() => (info = null)} />{/await}
{/if}

<style>
    .loras { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1); min-width: 0; }
    .lora { display: inline-flex; align-items: center; max-width: 100%; min-width: 0; }
    .tight { max-height: 98px; overflow-y: auto; overscroll-behavior: contain; }
    .pill { display: inline-flex; align-items: center; gap: 6px; height: 36px; min-width: 0; max-width: calc(50% - var(--space-1) / 2); padding: 0 10px; background: var(--color-raised); border-radius: var(--radius-sm); font-size: var(--text-small); color: var(--color-ink); }
    .pill:only-child { max-width: 100%; }
    .pill:active { background: var(--color-active); }
    .pn { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .pw { flex: none; color: var(--color-ink-2); font-variant-numeric: tabular-nums; }
    .ls { display: flex; flex-direction: column; gap: var(--space-3); }
    .path { margin: 0; overflow-wrap: anywhere; color: var(--color-ink-2); font-size: var(--text-small); }
    .lora :global(.chip) { gap: 0; padding: 0; background: transparent; }
    .lora :global(.chip > .chip-label) { height: 100%; padding: 0 6px; background: var(--color-raised); border-radius: var(--radius-sm) 0 0 var(--radius-sm); }
    .lora :global(.chip > .chip-label:hover:not(:active)) { background: var(--color-hover); }
    .lora :global(.chip .ui-num) { background: var(--color-raised); border-radius: 0 var(--radius-sm) var(--radius-sm) 0; }
    .lora :global(.chip > button:last-child) { margin-left: 1px; background: var(--color-danger); border-radius: var(--radius-sm); padding: 0 4px; opacity: 1; color: var(--color-danger-fg); }
    .lora :global(.chip > button:last-child:hover:not(:active)) { background: var(--color-danger-hover); color: var(--color-danger-fg); }
    .mode { align-self: stretch; min-width: 24px; padding: 4px 4px 0; display: flex; flex-direction: column; align-items: center; justify-content: space-between; line-height: 1; font-size: var(--text-small); font-weight: 600; color: var(--color-ink-2); background: var(--color-raised); border-radius: var(--radius-sm); }
    .mode-letter { line-height: 1; }
    .mode :global(svg) { display: block; opacity: 0.7; }
    .mode:hover:not(:active), .mode[aria-expanded='true']:not(:active) { background: var(--color-hover); color: var(--color-ink); }
    .mode:active { transform: scale(0.94); }
    .lora :global(.chip > span:has(> .mode)) { display: flex; align-self: stretch; margin-right: 1px; }
</style>
