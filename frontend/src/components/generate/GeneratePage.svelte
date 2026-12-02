<script lang="ts">
    import ParamPanel from '../params/ParamPanel.svelte';
    import CurrentImage from './CurrentImage.svelte';
    import BatchPanel from './BatchPanel.svelte';
    import BottomBar from './BottomBar.svelte';
    import MobileGenerate from './MobileGenerate.svelte';
    import ImageEditorModal from '../editor/ImageEditorModal.svelte';
    import ImageCompareModal from '../compare/ImageCompareModal.svelte';
    import { ui } from '../../lib/state/ui.svelte';
    import { gen } from '../../lib/state/gen.svelte';
    import { Splitter } from '../ui';
    import { onMount, untrack } from 'svelte';
    import { onGenerateKeys } from '../../lib/util/keys';

    let browserCollapsed = $state(false);
    let browserSize = $state<number>();
    function expandBrowser() {
        browserCollapsed = false;
    }
    function collapseBrowser() {
        browserCollapsed = true;
    }
    let seenOpenReq = ui.bottomOpenReq;
    $effect(() => {
        const req = ui.bottomOpenReq;
        if (req !== seenOpenReq) {
            seenOpenReq = req;
            if (!ui.mobile) {
                untrack(expandBrowser);
            }
        }
    });
    // the browser pane collapses to the model bar + tab row instead of hiding them
    let genEl = $state<HTMLDivElement>();
    let stripEl = $state<HTMLDivElement>();
    let stripPct = $state(0);
    $effect(() => {
        const g = genEl, strip = stripEl;
        if (!g || !strip) {
            return;
        }
        const update = () => {
            const h = g.clientHeight;
            stripPct = h > 0 ? (strip.offsetHeight / h) * 100 : 0;
        };
        const ro = new ResizeObserver(update);
        ro.observe(g);
        ro.observe(strip);
        update();
        return () => ro.disconnect();
    });
    const AVOID = '.panel, aside.batch';

    // classic currentimagehandler: arrows step the batch, ctrl+enter generates
    onMount(() => {
        const onKey = (e: KeyboardEvent) => onGenerateKeys(e, { generate: () => gen.generate(), fullscreen: !!ui.fullView });
        addEventListener('keydown', onKey);
        return () => removeEventListener('keydown', onKey);
    });
</script>

<!-- mobile is a separate layout (docs/mobile.md); desktop: params | image | batch over the browser -->
{#if ui.mobile}
    <MobileGenerate />
{:else}
    <div class="gen" bind:this={genEl}>
        <Splitter direction="vertical" persistKey="ahaswarm.split.browser" label="Resize browser panel" dragFloor={36} reverse defaultSize={45} min={Math.max(10, stripPct + 5)} max={85} unit="%" collapsible collapseTo={stripPct} paneOverflow="hidden" bind:size={browserSize} bind:collapsed={browserCollapsed} avoid={AVOID}>
            {#snippet first()}
                <Splitter persistKey="ahaswarm.split.params" label="Resize parameters panel" defaultSize={448} min={240} max={816} unit="px" collapsible>
                    {#snippet first()}<ParamPanel />{/snippet}
                    {#snippet second()}
                        <Splitter persistKey="ahaswarm.split.batch" label="Resize batch panel" reverse defaultSize={336} min={120} max={900} unit="px" collapsible>
                            {#snippet first()}<div class="image"><CurrentImage /></div>{/snippet}
                            {#snippet second()}<BatchPanel />{/snippet}
                        </Splitter>
                    {/snippet}
                </Splitter>
            {/snippet}
            {#snippet second()}<BottomBar bind:stripEl open={!browserCollapsed} onopen={expandBrowser} onclose={collapseBrowser} />{/snippet}
        </Splitter>
    </div>
{/if}

<ImageEditorModal />
<ImageCompareModal />

<style>
    .gen { height: 100%; min-height: 0; display: flex; flex-direction: column; }
    .gen > :global(.ui-splitter) { flex: 1; min-height: 0; }
    .image { height: 100%; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
</style>
