<script lang="ts">
    import LSliders from '@lucide/svelte/icons/sliders-horizontal';
    import LImage from '@lucide/svelte/icons/image';
    import LHistory from '@lucide/svelte/icons/history';
    import LEllipsis from '@lucide/svelte/icons/ellipsis';
    import LPen from '@lucide/svelte/icons/pen-line';
    import LGrid from '@lucide/svelte/icons/layout-grid';
    import LX from '@lucide/svelte/icons/x';
    import LPlus from '@lucide/svelte/icons/plus';
    import LBox from '@lucide/svelte/icons/box';
    import LLayers from '@lucide/svelte/icons/layers';
    import LImagePlus from '@lucide/svelte/icons/image-plus';
    import LImageUp from '@lucide/svelte/icons/image-up';
    import type { LucideIcon } from '@lucide/svelte';
    import { ui, type BottomTab } from '../../lib/state/ui.svelte';
    import { bottomTabs } from '../../lib/state/bottomTabs';
    import { cleanModelName, paramState } from '../../lib/state/params.svelte';
    import { activeInitImage, clearInitImage, initImageFromFile, promptImagesFromFiles } from '../../lib/state/actions';
    import { imageToolItems } from '../../lib/state/imageTools';
    import { hasPermission } from '../../lib/api/swarm';
    import { Icon, Menu, type MenuItem } from '../ui';
    import GenerateControls from './GenerateControls.svelte';

    export type MobileTab = 'params' | 'image' | 'output' | 'history' | 'more';
    let { tab, onshow, el = $bindable() }: { tab: MobileTab; onshow: (tab: MobileTab, browser?: BottomTab) => void; el?: HTMLDivElement } = $props();

    const prompt = $derived(`${paramState.values['prompt'] ?? ''}`.replace(/\s+/g, ' ').trim());
    const browsers = $derived(bottomTabs().filter(t => t.id !== 'history'));
    const showHistory = $derived(hasPermission('view_image_history'));
    const moreLabel = $derived(tab === 'more' ? (browsers.find(t => t.id === ui.bottomTab)?.label ?? 'More') : 'More');
    // inputs to the next generation, reachable without leaving the current tab
    let promptFiles = $state<HTMLInputElement>();
    let initFile = $state<HTMLInputElement>();
    const model = $derived(cleanModelName(`${paramState.values['model'] ?? ''}`));
    const init = $derived(activeInitImage());
    const promptImages = $derived((paramState.values['promptimages'] ?? []) as { data: string; filename?: string }[]);
    const canModels = $derived(hasPermission('fundamental_model_access'));
    const addItems = $derived<MenuItem[]>([
        ...(canModels ? [
            { id: 'model', label: model || 'Pick a model…', icon: LBox, onselect: () => onshow('more', 'Stable-Diffusion') },
            ...(paramState.byId['loras'] ? [{ id: 'lora', label: paramState.loras.length ? `LoRAs (${paramState.loras.length})` : 'Add LoRA', icon: LLayers, onselect: () => onshow('more', 'LoRA') }] : []),
            { separator: true },
        ] : []),
        ...(paramState.byId['promptimages'] ? [{ id: 'pimg', label: 'Add prompt image', icon: LImagePlus, onselect: () => promptFiles?.click() }] : []),
        ...(paramState.byId['initimage'] ? [{ id: 'init', label: init ? 'Replace init image' : 'Set init image', icon: LImageUp, onselect: () => initFile?.click() }] : []),
    ]);
    function removePromptImage(i: number) {
        const list = [...promptImages];
        list.splice(i, 1);
        paramState.values['promptimages'] = list;
    }
    const moreItems = $derived<MenuItem[]>([
        ...browsers.map(t => ({ id: t.id, label: t.label, checked: tab === 'more' && ui.bottomTab === t.id, onselect: () => onshow('more', t.id) })),
        { separator: true },
        ...imageToolItems(),
    ]);
</script>

{#snippet tabBtn(id: MobileTab, label: string, icon: LucideIcon)}
    <button type="button" class="tab" class:on={tab === id} aria-current={tab === id ? 'page' : undefined} onclick={() => onshow(id)}>
        <Icon {icon} /><span>{label}</span>
    </button>
{/snippet}

{#snippet thumb(data: string, tag: string, name: string, remove: () => void)}
    <span class="att">
        <button type="button" class="pic" aria-label="View {name}" onclick={() => (ui.fullView = { src: data, metadata: null })}><img src={data} alt="" /></button>
        {#if tag}<span class="tag">{tag}</span>{/if}
        <button type="button" class="rm" aria-label="Remove {name}" onclick={remove}><Icon icon={LX} /></button>
    </span>
{/snippet}

<div class="dock" bind:this={el} data-toast-anchor>
    {#if init || promptImages.length}
        <div class="attach" role="group" aria-label="Images for the next generation">
            {#if init}{@render thumb(init.data, 'Init', 'init image', clearInitImage)}{/if}
            {#each promptImages as m, i (i)}{@render thumb(m.data, '', m.filename ?? 'prompt image', () => removePromptImage(i))}{/each}
        </div>
    {/if}
    <div class="top">
        <button type="button" class="prompt" aria-label="Edit prompt" onclick={() => (ui.promptSheet = true)}>
            <Icon icon={LPen} /><span class="txt" class:ph={!prompt}>{prompt || 'Write a prompt…'}</span>
        </button>
        {#if addItems.length}
            <Menu items={addItems} label="Model, LoRAs and input images">
                {#snippet trigger(p)}<button {...p} type="button" class="add" aria-label="Model, LoRAs and input images"><Icon icon={LPlus} /></button>{/snippet}
            </Menu>
        {/if}
    </div>
    <input bind:this={promptFiles} type="file" accept="image/*" multiple hidden onchange={(e) => { void promptImagesFromFiles([...(e.currentTarget.files ?? [])]); e.currentTarget.value = ''; }} />
    <input bind:this={initFile} type="file" accept="image/*" hidden onchange={(e) => { const f = e.currentTarget.files?.[0]; if (f) void initImageFromFile(f); e.currentTarget.value = ''; }} />
    <div class="go"><GenerateControls block /></div>
    <nav class="tabs" aria-label="Generate sections">
        {@render tabBtn('params', 'Params', LSliders)}
        {@render tabBtn('image', 'Image', LImage)}
        {@render tabBtn('output', 'Output', LGrid)}
        {#if showHistory}{@render tabBtn('history', 'History', LHistory)}{/if}
        <Menu items={moreItems} label="More browsers and tools">
            {#snippet trigger(p)}
                <button {...p} type="button" class="tab" class:on={tab === 'more'} aria-current={tab === 'more' ? 'page' : undefined}>
                    <Icon icon={LEllipsis} /><span>{moreLabel}</span>
                </button>
            {/snippet}
        </Menu>
    </nav>
</div>

<style>
    .dock { flex: none; display: flex; flex-direction: column; gap: var(--space-2); padding: var(--space-2) var(--space-3) env(safe-area-inset-bottom); background: var(--color-panel); box-shadow: 0 -1px 0 var(--color-hover); }
    .top { display: flex; gap: var(--space-2); min-width: 0; }
    .top > :global(span) { flex: none; display: flex; }
    .add { flex: none; display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: var(--radius-ui); background: var(--color-raised); color: var(--color-ink); }
    .add:active, .add[aria-expanded='true'] { background: var(--color-active); }
    .add :global(svg) { width: 20px; height: 20px; }
    .attach { display: flex; gap: var(--space-3); padding: var(--space-1) var(--space-1) 0; overflow-x: auto; overscroll-behavior-x: contain; }
    .att { position: relative; flex: none; width: 56px; height: 56px; }
    .pic { display: block; width: 100%; height: 100%; padding: 0; border-radius: var(--radius-ui); overflow: hidden; background: var(--color-raised); }
    .pic img { display: block; width: 100%; height: 100%; object-fit: cover; }
    .tag { position: absolute; left: 3px; bottom: 3px; padding: 1px 5px; border-radius: 3px; background: rgb(0 0 0 / 0.7); color: #fff; font-size: 10px; font-weight: 600; line-height: 1.3; pointer-events: none; }
    .rm { position: absolute; top: -6px; right: -6px; display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: var(--color-float-btn); color: var(--color-ink); box-shadow: var(--shadow-float); }
    .rm::after { content: ''; position: absolute; inset: -9px; }
    .rm :global(svg) { width: 13px; height: 13px; }
    .prompt { flex: 1; display: flex; align-items: center; gap: var(--space-3); min-width: 0; height: 44px; padding: 0 var(--space-5); border-radius: var(--radius-ui); background: var(--color-raised); color: var(--color-ink-2); text-align: left; }
    .prompt:active { background: var(--color-active); }
    .prompt :global(svg) { flex: none; width: 16px; height: 16px; }
    .txt { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: var(--text-body); color: var(--color-ink); }
    .txt.ph { color: var(--color-ink-3); }
    .go { display: flex; min-width: 0; }
    .go :global(.gc) { flex: 1; min-width: 0; }
    .go :global(.gc .btn), .go :global(.gc .ui-group-btns) { flex: 1; min-width: 0; height: 52px; }
    .go :global(.gc .ctl) { height: 52px; font-size: 15px; }
    .go :global(.gc .int-btn) { width: 52px; }
    .go :global(.gc .chev) { width: 44px; min-width: 44px; max-width: 44px; }
    .go :global(.gc svg) { width: 18px; height: 18px; }
    .tabs { display: flex; align-items: stretch; margin: 0 calc(-1 * var(--space-3)); }
    .tabs > :global(*) { flex: 1 1 0; min-width: 0; display: flex; }
    .tab { flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; height: 52px; padding: 0 2px; background: none; color: var(--color-ink-3); font-size: var(--text-small); line-height: 1; }
    .tab span { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .tab :global(svg) { width: 20px; height: 20px; }
    .tab { position: relative; }
    .tab.on { color: var(--color-ink); font-weight: 600; }
    .tab.on::before { content: ''; position: absolute; top: 0; left: 25%; right: 25%; height: 2px; border-radius: 0 0 2px 2px; background: var(--color-accent); }
    .tab:active { background: var(--color-hover); }
    .tab:focus-visible { outline: var(--focus-ring); outline-offset: var(--focus-offset); }
</style>
