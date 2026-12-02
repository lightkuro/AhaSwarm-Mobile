<script lang="ts">
    import type { Snippet } from 'svelte';
    import LListFilter from '@lucide/svelte/icons/list-filter';
    import { ui } from '../../lib/state/ui.svelte';
    import { IconButton } from '../ui';

    // desktop: the controls sit inline in the parent's row. phone: a toggle shows them on their own wrapped lines
    let { label = 'filters', children }: { label?: string; children: Snippet } = $props();
    let open = $state(false);
</script>

{#if ui.mobile}
    <IconButton variant="default" icon={LListFilter} label="{open ? 'Hide' : 'Show'} {label}" pressed={open} onclick={() => (open = !open)} />
    {#if open}<div class="more">{@render children()}</div>{/if}
{:else}
    {@render children()}
{/if}

<style>
    .more { flex: 1 1 100%; min-width: 0; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }
</style>
