<script lang="ts">
    import { gen, slotShown, stepLabel, type Job } from '../../lib/state/gen.svelte';
    import { batchSettings } from '../../lib/state/batch.svelte';
    import { ui } from '../../lib/state/ui.svelte';
    import { cleanModelName } from '../../lib/state/params.svelte';
    import { parseMetadata } from '../../lib/util/metadata';
    import { QueueItem, InfoButton } from '../ui';
    import MetadataView from './MetadataView.svelte';

    let { empty = '', onpick }: { empty?: string; onpick?: () => void } = $props();

    // show this generation's live preview in the current image
    function pick(j: Job) {
        gen.pickJobPreview(j);
        ui.closePicker();
        ui.backTo = null;
        ui.promptSheet = false;
        ui.batchOpen = false;
        ui.paramsOpen = false;
        ui.bottomOpen = false;
        ui.go('generate');
        onpick?.();
    }

    const realSlots = (j: Job) => Object.values(j.slots).filter(s => s.index >= 0);

    function jobProgress(j: Job): number | null {
        const slots = realSlots(j);
        if (gen.isWaiting(j)) return 0;
        if (!slots.length) return null;
        const total = Math.max(j.images, slots.length);
        return slots.reduce((a, s) => a + (s.done ? 1 : slotShown(s)), 0) / total;
    }
    const running = $derived([...gen.running].reverse());
    const failed = $derived(batchSettings.values.showSpinners ? gen.jobs.filter(j => j.state === 'error').slice(0, 3) : []);

    const timeFormat = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit', second: '2-digit' });
    const launched = (j: Job) => timeFormat.format(j.started);
    // clock and am/pm apart, so the marker can be set smaller
    const clock = (j: Job) => {
        const parts = timeFormat.formatToParts(j.started);
        return { time: parts.filter(p => p.type !== 'dayPeriod').map(p => p.value).join('').trim(), period: parts.find(p => p.type === 'dayPeriod')?.value ?? '' };
    };
    const params = (j: Job) => parseMetadata(j.metadata)?.params ?? {};
    const seedValue = (j: Job) => {
        const s = j.seed ?? params(j).seed;
        return s != null && `${s}` !== '' && `${s}` !== '-1' ? `${s}` : '';
    };
    const modelName = (j: Job) => {
        const m = params(j).model;
        return typeof m === 'string' && m ? cleanModelName(m) : '';
    };
    const title = (j: Job) => {
        const parts = [launched(j)];
        const seed = seedValue(j), model = modelName(j);
        if (seed) parts.push(`Seed ${seed}`);
        if (model) parts.push(model);
        return parts.join(' ');
    };
    const stats = (j: Job) => {
        const slots = realSlots(j);
        const done = slots.filter(s => s.done).length;
        const active = slots.filter(s => !s.done);
        const current = active.length ? active.reduce((a, s) => a + s.current, 0) / active.length : (slots.length && slots.every(s => s.done) ? 1 : 0);
        const p = params(j);
        const steps = Math.max(0, Number(p.steps ?? 0) || 0);
        const stepNow = steps ? Math.min(steps, Math.round(current * steps)) : 0;
        const on = (v: unknown) => v === true || `${v}`.toLowerCase() === 'true';
        const parts = [`${done}/${j.images} images`];
        if (gen.isWaiting(j)) {
            parts.push('queued');
            return parts.join(', ');
        }
        if (j.detached) {
            parts.push('still running on the server, no live progress');
            return parts.join(', ');
        }
        if (on(p.outputintermediateimages) || on(p.saveintermediateimages)) parts.push('Intermediates on');
        // the count measured from the running node (a refiner pass has its own) beats the Steps parameter
        const measured = active.length === 1 ? stepLabel(active[0]) : '';
        if (measured) parts.push(`step ${measured}`);
        else if (steps && current > 0) parts.push(`step ${stepNow}/${steps}`);
        else if (active.length) parts.push(active.some(s => s.seen) ? 'working' : 'starting');
        return parts.join(', ');
    };
</script>

{#snippet when(j: Job)}
    {@const c = clock(j)}
    <span class="when tabular-nums">{c.time}{#if c.period}{' '}<span class="ap">{c.period}</span>{/if}</span>
{/snippet}

{#snippet head(j: Job)}
    <span class="qhead">
        {@render when(j)}
        {#if seedValue(j)}<span><span class="text-ink-3 font-normal">Seed</span> {seedValue(j)}</span>{/if}
        <span class="qtail">
            {#if modelName(j)}<span class="qmodel"><span class="text-ink-3 font-normal">Model</span> {modelName(j)}</span>{/if}
            <span class="qprompt">{j.prompt || '(empty prompt)'}</span>
        </span>
    </span>
{/snippet}

{#if running.length || failed.length}
    <div class="queue" role="list" aria-label="Generation queue">
        {#each running as j (j.id)}
            <div role="listitem">
                <QueueItem title={title(j)} detail={stats(j)} status="running"
                    progress={jobProgress(j)} dot={false} onclick={j.detached ? undefined : () => pick(j)} oncancel={() => gen.interruptJob(j)} cancelDisabled={!gen.canCancel(j)}>
                    {#snippet heading()}{@render head(j)}{/snippet}
                    {#snippet actions()}
                        <InfoButton label="this generation" title="" wide compact class="bg-base">
                            <MetadataView metadata={j.metadata ?? null} inline />
                        </InfoButton>
                    {/snippet}
                </QueueItem>
            </div>
        {/each}
        {#each failed as j (j.id)}
            <div role="listitem">
                <QueueItem title={title(j)} detail={`Failed${j.error ? `  ${j.error}` : ''}`} status="error">
                    {#snippet heading()}{@render head(j)}{/snippet}
                </QueueItem>
            </div>
        {/each}
    </div>
{:else if empty}
    <p class="hint">{empty}</p>
{/if}

<style>
    .queue { display: flex; flex-direction: column; gap: var(--space-1); }
    .when { white-space: nowrap; }
    /* phone: info over cancel at the right, the text and the bar keep the rest of the row */
    @media (pointer: coarse) and (max-width: 768px) {
        .ap { font-size: 0.75em; color: var(--color-ink-3); }
        .queue :global(.ui-row:has(.ui-row-acts > :nth-child(2))) { min-height: 108px; padding-right: 60px; justify-content: space-between; }
        .queue :global(.ui-row:has(.ui-row-acts > :nth-child(2)) .ui-row-acts) { position: absolute; top: var(--space-2); right: var(--space-2); flex-direction: column; }
        .queue :global(.ui-row-detail) { white-space: normal; display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; }
    }
    /* desktop: time, seed, model on one line, prompt on the next */
    .qhead { display: grid; grid-template-columns: auto auto minmax(0, 1fr); align-items: baseline; column-gap: var(--space-3); min-width: 0; }
    .qtail { display: contents; }
    /* prompt on its own line under time/seed/model, like the old meta line */
    .qprompt { grid-column: 1 / -1; font-size: var(--text-small, 12px); font-weight: 400; line-height: 17px; color: var(--color-ink-2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .qmodel { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    /* time and seed share the first line; the model wraps below, and the prompt gets its own last row that scrolls sideways */
    :global(:where(:root[data-mobile])) .qhead { display: flex; flex-wrap: wrap; align-items: baseline; column-gap: var(--space-3); }
    :global(:where(:root[data-mobile])) .qhead > :not(.qtail) { white-space: nowrap; }
    :global(:where(:root[data-mobile])) .qtail { display: block; flex: 1 0 100%; min-width: 0; }
    :global(:where(:root[data-mobile])) .qmodel { display: block; white-space: normal; overflow: visible; overflow-wrap: anywhere; }
    :global(:where(:root[data-mobile])) .qprompt { display: block; overflow-x: auto; text-overflow: clip; pointer-events: auto; scrollbar-width: none; }
    .hint { margin: 0; padding: var(--space-2) 0; font-size: var(--text-small, 12px); color: var(--color-ink-3); }
</style>
