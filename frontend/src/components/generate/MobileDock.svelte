<script lang="ts">
    import LSliders from '@lucide/svelte/icons/sliders-horizontal';
    import LImage from '@lucide/svelte/icons/image';
    import LImages from '@lucide/svelte/icons/images';
    import LHistory from '@lucide/svelte/icons/history';
    import LEllipsis from '@lucide/svelte/icons/ellipsis';
    import LPen from '@lucide/svelte/icons/pen-line';
    import LGrid from '@lucide/svelte/icons/layout-grid';
    import LX from '@lucide/svelte/icons/x';
    import type { LucideIcon } from '@lucide/svelte';
    import { ui, type BottomTab } from '../../lib/state/ui.svelte';
    import { bottomTabs } from '../../lib/state/bottomTabs';
    import { paramState } from '../../lib/state/params.svelte';
    import { editorState } from '../../lib/state/editor.svelte';
    import { compare } from '../../lib/state/compare.svelte';
    import { hasPermission } from '../../lib/api/swarm';
    import { Icon, Menu, type MenuItem } from '../ui';
    import GenerateControls from './GenerateControls.svelte';

    export type MobileTab = 'params' | 'image' | 'output' | 'history' | 'more';
    let { tab, onshow, el = $bindable() }: { tab: MobileTab; onshow: (tab: MobileTab, browser?: BottomTab) => void; el?: HTMLDivElement } = $props();

    const prompt = $derived(`${paramState.values['prompt'] ?? ''}`.replace(/\s+/g, ' ').trim());
    const browsers = $derived(bottomTabs().filter(t => t.id !== 'history'));
    const showHistory = $derived(hasPermission('view_image_history'));
    const moreLabel = $derived(tab === 'more' ? (browsers.find(t => t.id === ui.bottomTab)?.label ?? 'More') : 'More');
    const moreItems = $derived<MenuItem[]>([
        ...browsers.map(t => ({ id: t.id, label: t.label, checked: tab === 'more' && ui.bottomTab === t.id, onselect: () => onshow('more', t.id) })),
        { separator: true },
        { id: 'editor', label: editorState.editor ? 'Image Editor (editing)' : 'Image Editor', icon: LImage, onselect: () => editorState.show() },
        ...(editorState.editor ? [{ id: 'discard', label: 'Discard the image edit', icon: LX, danger: true, onselect: () => editorState.discard() }] : []),
        { id: 'compare', label: 'Compare', icon: LImages, checked: compare.visible, onselect: () => compare.open() },
    ]);
</script>

{#snippet tabBtn(id: MobileTab, label: string, icon: LucideIcon)}
    <button type="button" class="tab" class:on={tab === id} aria-current={tab === id ? 'page' : undefined} onclick={() => onshow(id)}>
        <Icon {icon} /><span>{label}</span>
    </button>
{/snippet}

<div class="dock" bind:this={el} data-toast-anchor>
    <button type="button" class="prompt" aria-label="Edit prompt" onclick={() => (ui.promptSheet = true)}>
        <Icon icon={LPen} /><span class="txt" class:ph={!prompt}>{prompt || 'Write a prompt…'}</span>
    </button>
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
    .prompt { display: flex; align-items: center; gap: var(--space-3); width: 100%; min-width: 0; height: 44px; padding: 0 var(--space-5); border-radius: var(--radius-ui); background: var(--color-raised); color: var(--color-ink-2); text-align: left; }
    .prompt:active { background: var(--color-active); }
    .prompt :global(svg) { flex: none; width: 16px; height: 16px; }
    .txt { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: var(--text-body); color: var(--color-ink); }
    .txt.ph { color: var(--color-ink-3); }
    .go { display: flex; min-width: 0; }
    .go :global(.gc) { flex: 1; min-width: 0; gap: var(--space-2); }
    .go :global(.gc .ctl) { height: 52px; font-size: 15px; }
    .go :global(.gc .ctl-icon) { width: 52px; }
    .go :global(.gc .ui-split), .go :global(.gc .ui-split .ui-group-btns) { height: 52px; flex: 1; min-width: 0; }
    .go :global(.gc .ui-split .ui-group-btns > .ctl:last-child) { width: 44px; }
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
