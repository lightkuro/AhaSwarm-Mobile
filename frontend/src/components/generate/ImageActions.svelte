<script lang="ts">
    import LStar from '@lucide/svelte/icons/star';
    import ChevronDown from '@lucide/svelte/icons/chevron-down';
    import { mediaType, parseMetadata } from '../../lib/util/metadata';
    import { editorState } from '../../lib/state/editor.svelte';
    import { hasPermission } from '../../lib/api/swarm';
    import { reuseParams, toggleStar } from '../../lib/state/actions';
    import { imageActionOn, imageCurrentMoreItems } from '../../lib/state/imageMenu';
    import { Button, Icon, Menu, type MenuItem } from '../ui';

    let { item, ondone, rail = false }: { item: { src: string; metadata: string | null }; ondone?: () => void; rail?: boolean } = $props();
    const cur = $derived(item);
    const isData = $derived(!!item.src?.startsWith('data:'));

    let starred = $state<Record<string, boolean>>({});
    const isStarred = $derived(cur ? (starred[cur.src] ?? !!parseMetadata(cur.metadata)?.raw?.is_starred) : false);

    async function star() {
        if (!cur) {
            return;
        }
        const s = await toggleStar(cur.src);
        if (s !== null) {
            starred[cur.src] = s;
        }
    }

    const moreItems = $derived<MenuItem[]>(cur ? imageCurrentMoreItems(cur, ondone) : []);

</script>

<div class="ui-dense acts" class:rail role="toolbar" aria-label="Image actions">
    {#if imageActionOn('edit') && mediaType(cur.src) === 'image'}<Button onclick={async () => { if (await editorState.open(cur.src)) ondone?.(); }}>{editorState.active ? 'Edit Image' : 'Image Editor'}</Button>{/if}
    {#if !isData && hasPermission('user_star_images') && imageActionOn('star')}<Button variant={isStarred ? 'primary' : 'default'} icon={LStar} iconOnly={rail} aria-label={rail ? (isStarred ? 'Starred' : 'Star') : undefined} fill={isStarred ? 'currentColor' : 'none'} onclick={star}>{#if !rail}{isStarred ? 'Starred' : 'Star'}{/if}</Button>{/if}
    {#if imageActionOn('reuse')}<Button onclick={() => { reuseParams(cur.metadata); ondone?.(); }}>Reuse Parameters</Button>{/if}
    {#if moreItems.length}
    <Menu items={moreItems} label="More image actions">
        {#snippet trigger(p)}<Button {...p}>More <Icon icon={ChevronDown} /></Button>{/snippet}
    </Menu>
    {/if}
</div>

<style>
    .acts { display: flex; flex-wrap: wrap; gap: var(--space-1); }
    .acts.rail > :global(*) { flex: 1 1 auto; display: flex; }
    .acts.rail :global(.ctl) { flex: 1 1 auto; padding: 0 var(--space-3); font-size: var(--text-ui); }
    .acts :global(.ctl:not(.ctl-strong)) { box-shadow: var(--shadow-float); }
    .acts :global(.ui-group-btns .ctl) { box-shadow: none; }
</style>
