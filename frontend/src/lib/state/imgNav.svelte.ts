import { gen, type OutputImage } from './gen.svelte';
import { ui } from './ui.svelte';

export type NavItem = { src: string; metadata: string | null; thumb?: string };

// the list the picture on screen belongs to, so it can be paged through
class ImgNav {
    // phone: the History grid as shown, set by the page while it is mounted
    history = $state.raw<NavItem[]>([]);
    // sideways offset of the picture while a finger drags it
    drag = $state(0);
    settling = $state(false);
    // the last step taken, for the slide the new picture comes in with
    entered = $state.raw<{ dir: number } | null>(null);

    around(src: string | undefined): { list: readonly NavItem[]; i: number; output: boolean } | null {
        if (!src) {
            return null;
        }
        const out = gen.ordered;
        let i = out.findIndex(o => o.src === src);
        if (i !== -1) {
            return { list: out, i, output: true };
        }
        if (!ui.mobile) {
            return null;
        }
        i = this.history.findIndex(o => o.src === src);
        return i === -1 ? null : { list: this.history, i, output: false };
    }

    private get src(): string | undefined {
        return ui.fullView?.src ?? gen.current?.src;
    }

    get count(): number {
        return this.around(this.src)?.list.length ?? 0;
    }

    has(dir: number): boolean {
        const a = this.around(this.src);
        return !!a && !!a.list[a.i + dir];
    }

    step(dir: number): boolean {
        const src = this.src;
        const a = this.around(src);
        const next = a?.list[a.i + dir];
        if (!a || !next) {
            return false;
        }
        if (a.output) {
            gen.current = next as OutputImage;
        }
        else {
            gen.setCurrent(next.src, next.metadata, 'history', next.thumb);
        }
        if (ui.backTo === src) {
            ui.backTo = next.src;
        }
        if (ui.fullView) {
            ui.fullView = { src: next.src, metadata: next.metadata };
        }
        this.drag = 0;
        this.settling = false;
        this.entered = { dir };
        return true;
    }

    // let go without stepping: the picture slides back
    release(): void {
        this.settling = this.drag !== 0;
        this.drag = 0;
    }
}

export const imgNav = new ImgNav();
