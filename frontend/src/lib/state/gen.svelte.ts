import { api, hasPermission, outputPrefix } from '../api/swarm';
import type { CurrentStatus, GenWSMessage } from '../api/types';
import { resolveUrl, SwarmApiError, type WSHandle } from '../api/client';
import { paramState } from './params.svelte';
import { checkSwarmUpdates } from '../swarmUpdate';
import { checkAppVersion } from '../pwa.svelte';
import { ui } from './ui.svelte';
import { presetState } from './presets.svelte';
import { userSettings } from './usersettings.svelte';
import { batchSettings } from './batch.svelte';
import { parseMetadata } from '../util/metadata';

export interface OutputImage {
    src: string;
    metadata: string | null;
    batch: string;
    jobId: number;
    time: number;
    // output Intermediate Images: a stage before the final image (eg before the refiner)
    intermediate?: boolean;
    // a small copy the page already has, shown while the full image loads
    thumb?: string;
    // the mini grid of all images, sent after a multi-image generation
    grid?: boolean;
    set?: string;
    ratio?: string;
}

function imageSetKey(jobId: number, batchIndex: number, src: string, metadata: string | null): string {
    const p = batchIndex === -1 ? null : parseMetadata(metadata)?.params;
    if (p?.seed == null) {
        return `${jobId}|${src}`;
    }
    return `${jobId}|${p.seed}|${p.variationseed ?? ''}`;
}
function imageSets(outputs: OutputImage[]): OutputImage[][] {
    const sets = new Map<string, OutputImage[]>();
    for (const o of outputs) {
        const k = o.set ?? `${o.jobId}|${o.src}`;
        const list = sets.get(k);
        if (list) {
            list.push(o);
        }
        else {
            sets.set(k, [o]);
        }
    }
    // the final image leads its set even when a later stage (eg a second intermediate) arrived after it
    return [...sets.values()].map(s => (s.length > 1 ? [...s.filter(o => !o.intermediate), ...s.filter(o => o.intermediate)] : s));
}

const MAX_DATA_OUTPUTS = 30;
function capOutputs(list: OutputImage[]): OutputImage[] {
    let data = 0;
    const kept = list.filter(o => !o.src.startsWith('data:') || ++data <= MAX_DATA_OUTPUTS);
    // classic user setting MaxBatchRetain
    const max = Math.max(1, parseInt(`${userSettings.get('ui.maxbatchretain', 10000)}`) || 10000);
    return kept.length > max ? kept.slice(0, max) : kept;
}

function requestedRatio(input: Record<string, unknown>): string | undefined {
    const w = Number(input['width']), h = Number(input['height']);
    return w > 0 && h > 0 ? `${w} / ${h}` : undefined;
}

const outputKind = (batchIndex: string | number, metadata: string | null) => {
    const i = Number(batchIndex);
    return { grid: i === -1, intermediate: i <= -10 || !!parseMetadata(metadata)?.extra['intermediate'] };
};

function applyJobMetadata(job: Job, raw: string | null | undefined): void {
    if (!raw) return;
    const parsed = parseMetadata(raw);
    if (!parsed) return;
    job.metadata = raw;
    const seed = parsed.params?.seed;
    if (seed != null && `${seed}` !== '' && `${seed}` !== '-1') job.seed = `${seed}`;
}

export interface Slot {
    key: string;
    index: number;
    overall: number;
    current: number;
    // position in the node that is running (a sampler's step count), 0 when unknown
    step: number;
    steps: number;
    preview: string | null;
    done: boolean;
    // a step count has been seen for this slot, so a gap without one is between stages, not the start
    seen?: boolean;
}

// the server sends only value / max for the running node; max is recovered from the size of one increment
const MAX_STEPS = 1000;
function trackSteps(s: Slot, cur: number): void {
    const delta = cur - s.current;
    if (cur <= 0 || delta < -1e-6) {
        s.steps = 0;
    }
    else if (delta > 1e-6) {
        const est = Math.round(1 / delta);
        if (est >= 2 && est <= MAX_STEPS && est > s.steps) {
            s.steps = est;
        }
    }
    s.step = s.steps ? Math.min(s.steps, Math.round(cur * s.steps)) : 0;
    if (s.steps) {
        s.seen = true;
    }
}

export function stepLabel(s: Slot): string {
    return s.steps ? `${s.step}/${s.steps}` : '';
}

// how far a slot is, 0 to 1. the server's overall figure counts workflow nodes done, so it is most of the way
// there before the first sampling step and then stands still: the steps of the running node are the progress shown
export function slotShown(s: Slot): number {
    return s.steps ? s.current : 0;
}

const begun = (s: Slot) => s.overall > 0 || !!s.seen || s.done;

export function slotLabel(s: Slot): string {
    return stepLabel(s) || (s.seen ? 'Working' : 'Starting');
}

export interface Job {
    id: number;
    images: number;
    prompt: string;
    started: number;
    state: 'running' | 'done' | 'error' | 'interrupted';
    slots: Record<string, Slot>;
    // requested width / height as a CSS aspect ratio (placeholders and previews take it before an image exists)
    ratio?: string;
    key?: string;
    seedKey: string;
    // snapshot of the request, for the queue info popover
    input?: Record<string, any>;
    // resolved seed from server metadata (gen_progress.metadata, then the image)
    seed?: string;
    // raw server metadata for the running gen (classic gen_progress.metadata)
    metadata?: string | null;
    // saved intermediate outputs (batch_index <= -10 or extra.intermediate), not live previews
    intermediates: number;
    error?: string;
    handle?: WSHandle;
    // the connection dropped (page suspended in the background) while the server kept generating
    detached?: boolean;
    lastMsg: number;
    // the page was in the background at some point while this ran
    away?: boolean;
    // after a resume: detach if nothing arrives on the socket by this time
    watchUntil?: number;
    // newest History file when this started: recovery only takes files newer than it
    mark?: string;
    preview?: boolean;
    // held on the client until the job before it ends, so cancelling it never reaches the server
    connect?: (onMessage: (m: GenWSMessage) => void) => WSHandle;
}

// a phone suspends a background page and drops its sockets; the server finishes the job regardless
const AWAY_MS = 3000;
const WATCH_MS = 15_000;
const SETTLE_MS = 5000;
const RECOVER_DEPTH = 10;
const PENDING_KEY = 'ahaswarm.pendingJobs';
const PENDING_MAX_AGE = 60 * 60_000;
const touchDevice = () => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;

let jobCounter = 0;
const completionPlayed = new WeakSet<Job>();

function quietWhenInterrupted(interrupted: boolean): boolean {
    return interrupted && `${userSettings.get('ui.removeinterruptedgens', false)}` !== 'true';
}

// classic playCompletionAudio; interrupted gens stay quiet unless ui.removeinterruptedgens
export function playCompletionSound(interrupted = false): void {
    if (quietWhenInterrupted(interrupted)) {
        return;
    }
    const file = `${userSettings.get('audio.completionsound', '') ?? ''}`;
    if (!file) {
        return;
    }
    const audio = new Audio(resolveUrl(`/Audio/${file}`));
    const vol = parseFloat(`${userSettings.get('audio.volume', 0.5)}`);
    audio.volume = Math.min(1, Math.max(0, Number.isFinite(vol) ? vol : 0.5)); // outside 0..1 throws
    void audio.play().catch(() => {});
}

function noteJobCompletion(job: Job): void {
    if (completionPlayed.has(job) || quietWhenInterrupted(job.state === 'interrupted')) {
        return;
    }
    completionPlayed.add(job);
    playCompletionSound();
}

class GenState {
    jobs = $state<Job[]>([]);
    // newest first
    outputs = $state.raw<OutputImage[]>([]);
    #current = $state.raw<OutputImage | null>(null); // swapped whole, never mutated
    get current(): OutputImage | null {
        return this.#current;
    }
    set current(v: OutputImage | null) {
        this.#current = v;
        this.previewPick = null; // choosing an image leaves a picked preview
    }
    livePreview = $state<string | null>(null);
    // batch preview picked into the current image, until its final image arrives
    previewPick = $state.raw<{ jobId: number; index: number } | null>(null);
    pickedPreview = $derived.by(() => {
        const p = this.previewPick;
        if (!p) return null;
        const job = this.jobs.find(j => j.id === p.jobId);
        const slot = job?.slots[`${p.jobId}-${p.index}`];
        if (!job || job.state !== 'running' || !slot || slot.done) return null;
        return { src: slot.preview, ratio: job.ratio };
    });
    status = $state<CurrentStatus | null>(null);
    statusError = $state<string | null>(null);
    updating = $state(false);
    private updateTimer: number | undefined;
    forever = $state(false);
    private timer: number | undefined;
    private pollMs = 0;
    private statusKey = '';
    private foreverTimer: number | undefined;
    private lastForeverParams: string | null = null;
    private hiddenAt = 0;
    private idlePolls = 0;
    private recovering = false;
    // newest file this page has seen land in History, null until known
    private newest: string | null = null;

    running = $derived(this.jobs.filter(j => j.state === 'running'));
    batchGroups = $derived.by(() => {
        if (!batchSettings.values.separateBatches) {
            return [{ jobId: 0, sets: imageSets(this.outputs) }];
        }
        const groups = new Map<number, OutputImage[]>();
        for (const o of this.outputs) {
            if (!groups.has(o.jobId)) {
                groups.set(o.jobId, []);
            }
            groups.get(o.jobId)!.push(o);
        }
        return [...groups].map(([jobId, outputs]) => ({ jobId, sets: imageSets(outputs) }));
    });
    ordered = $derived(this.batchGroups.flatMap(g => g.sets.flat()));
    progress = $derived.by(() => {
        const open = this.running.filter(j => !j.connect).flatMap(j => Object.values(j.slots)).filter(s => !s.done);
        // jobs waiting their turn would only drag the figure down: show the ones being worked on
        const active = open.filter(begun);
        const slots = active.length ? active : open;
        if (!slots.length) {
            return null;
        }
        const overall = slots.reduce((a, s) => a + s.overall, 0) / slots.length;
        const current = slots.reduce((a, s) => a + s.current, 0) / slots.length;
        const shown = slots.reduce((a, s) => a + slotShown(s), 0) / slots.length;
        const label = slots.length === 1 ? slotLabel(slots[0]) : slots.some(s => s.steps) ? `${Math.round(shown * 100)}%` : slots.some(s => s.seen) ? 'Working' : 'Starting';
        return { overall, current, shown, label, count: slots.length };
    });

    // a disconnect in this window after Update and Restart is treated as an update
    expectUpdate(ms = 30_000): void {
        this.updating = true;
        clearTimeout(this.updateTimer);
        this.updateTimer = window.setTimeout(() => {
            this.updating = false;
            this.updateTimer = undefined;
        }, ms);
    }

    private clearUpdating(): void {
        clearTimeout(this.updateTimer);
        this.updateTimer = undefined;
        this.updating = false;
    }

    startStatusPolling(): void {
        this.restorePending();
        let polling = false;
        let failMs = 0;
        let backendKey = '';
        const tick = async () => {
            // one at a time: a stalled poll every 2s fills the browser's per-host connection pool
            if (document.hidden || polling) {
                return;
            }
            polling = true;
            try {
                const st = await api.getCurrentStatus();
                this.applyStatus(st);
                this.reconcile(st);
                const b = st.backend_status;
                const key = `${b?.status ?? ''}|${b?.any_loading ?? ''}|${(st.supported_features ?? []).join(',')}`;
                if (this.statusError || (backendKey && key !== backendKey)) {
                    void checkSwarmUpdates(true);
                    void checkAppVersion(undefined, true);
                }
                backendKey = key;
                this.statusError = null;
                this.clearUpdating();
                failMs = 0;
            }
            catch (e) {
                this.statusError = e instanceof Error ? e.message : String(e);
                if (this.pollMs) {
                    // 2s, 4s, 8s, then 10s while down
                    failMs = failMs ? Math.min(failMs * 2, 10_000) : 2000;
                    this.schedulePoll(failMs);
                }
            }
            finally {
                polling = false;
            }
        };
        tick();
        this.schedulePoll(2000);
        this.pollTick = tick;
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.hiddenAt = Date.now();
                return;
            }
            this.resume();
            tick();
        });
        // ios restores a page from the back/forward cache without a visibility change
        window.addEventListener('pageshow', (e) => {
            if (e.persisted) {
                this.resume();
                tick();
            }
        });
        window.addEventListener('online', () => tick());
    }

    private pollTick: (() => void) | null = null;

    refreshStatus(): void {
        this.pollTick?.();
    }

    // classic reviseStatusBar: poll every 2s while the status bar has something to say, otherwise every 60s
    private schedulePoll(ms: number): void {
        if (ms === this.pollMs) {
            return;
        }
        this.pollMs = ms;
        clearInterval(this.timer);
        this.timer = window.setInterval(() => this.pollTick?.(), ms);
    }

    applyStatus(st: Partial<CurrentStatus>): void {
        if (!st) {
            return;
        }
        const next = { ...(this.status ?? {} as CurrentStatus), ...st } as CurrentStatus;
        const key = JSON.stringify(next);
        const changed = key !== this.statusKey;
        if (changed) {
            this.statusKey = key;
            this.status = next;
        }
        if (this.pollMs) {
            const g = next.status, b = next.backend_status;
            const working = !!(g && (g.waiting_gens || g.live_gens || g.loading_models || g.waiting_backends)) || this.running.length > 0;
            // 2s while generating or the status bar has a class; 5s when idle so a disconnect isn't a minute late
            this.schedulePoll(working || !!(b as any)?.class ? 2000 : 5000);
        }
        if (st.supported_features && JSON.stringify(st.supported_features) !== JSON.stringify(paramState.serverFeatures)) {
            paramState.syncServerFeatures(st.supported_features);
        }
    }

    private resume(): void {
        const away = this.hiddenAt ? Date.now() - this.hiddenAt : 0;
        this.hiddenAt = 0;
        for (const j of this.running) {
            if (j.detached || j.connect) {
                continue;
            }
            const state = j.handle?.socket.readyState;
            if (state === WebSocket.CLOSING || state === WebSocket.CLOSED) {
                this.detach(j);
            }
            else if (away >= AWAY_MS) {
                // the socket can look open and be dead: give it a moment to prove otherwise
                j.away = true;
                j.watchUntil = Date.now() + WATCH_MS;
            }
        }
    }

    private detach(job: Job): void {
        if (job.detached || job.state !== 'running') {
            return;
        }
        job.detached = true;
        job.watchUntil = undefined;
        job.handle?.close();
        this.savePending();
        if (this.running.every(j => j.detached)) {
            this.livePreview = null;
        }
    }

    // jobs in flight survive a reload (a phone reloads a background tab on its own): they come back as detached
    private savePending(): void {
        if (!touchDevice()) {
            return;
        }
        try {
            const list = this.running.filter(j => !j.preview && !j.connect).map(j => ({ prompt: j.prompt, images: Object.values(j.slots).filter(s => !s.done && s.index >= 0).length, started: j.started, ratio: j.ratio, mark: j.mark }));
            if (list.length) {
                localStorage.setItem(PENDING_KEY, JSON.stringify(list));
            }
            else {
                localStorage.removeItem(PENDING_KEY);
            }
        }
        catch {
            // storage is a convenience here
        }
    }

    private restorePending(): void {
        if (!touchDevice()) {
            return;
        }
        let list: { prompt: string; images: number; started: number; ratio?: string; mark?: string }[] = [];
        try {
            list = JSON.parse(localStorage.getItem(PENDING_KEY) ?? '[]');
        }
        catch {
            list = [];
        }
        if (!Array.isArray(list)) {
            return;
        }
        // stored newest first, like jobs
        for (const p of [...list].reverse()) {
            if (!p || typeof p.prompt !== 'string' || !(p.images > 0) || Date.now() - p.started > PENDING_MAX_AGE) {
                continue;
            }
            const id = ++jobCounter;
            const slots: Record<string, Slot> = {};
            for (let i = 0; i < p.images; i++) {
                slots[`${id}-${i}`] = { key: `${id}-${i}`, index: i, overall: 0, current: 0, step: 0, steps: 0, preview: null, done: false };
            }
            this.jobs.unshift({ id, images: p.images, prompt: p.prompt, started: p.started, lastMsg: p.started, state: 'running', slots, ratio: p.ratio, seedKey: `restored-${id}`, seed: '', metadata: null, intermediates: 0, detached: true, away: true, mark: p.mark });
        }
        this.savePending();
    }

    private async markHistory(job: Job): Promise<void> {
        if (this.newest === null && hasPermission('view_image_history')) {
            try {
                const top = (await api.listImages('', RECOVER_DEPTH, 'Date', false)).files?.[0];
                if (this.newest === null) {
                    this.newest = top ? `${outputPrefix()}/${top.src}` : '';
                }
            }
            catch {
                return;
            }
        }
        if (this.newest !== null && job.mark === undefined) {
            job.mark = this.newest;
            this.savePending();
        }
    }

    // after each status poll: settle jobs whose connection was lost
    private reconcile(st: CurrentStatus): void {
        const g = st?.status;
        if (!g) {
            return;
        }
        const now = Date.now();
        const idle = !(g.waiting_gens || g.live_gens || g.loading_models || g.waiting_backends);
        for (const j of this.running) {
            if (j.detached || j.connect) {
                continue;
            }
            if (j.watchUntil && now > j.watchUntil) {
                j.watchUntil = undefined;
                if (g.live_gens && now - j.lastMsg > WATCH_MS) {
                    this.detach(j);
                }
            }
            // the server reports this session idle, so a job still shown as running lost its socket
            if (j.away && idle && this.idlePolls >= 1 && now - j.lastMsg > SETTLE_MS && now - j.started > SETTLE_MS) {
                this.detach(j);
            }
        }
        this.idlePolls = idle ? this.idlePolls + 1 : 0;
        const lost = this.running.filter(j => j.detached);
        if (lost.length && idle && this.idlePolls >= 2 && !this.recovering) {
            void this.recover(lost);
        }
    }

    // the server finished these without us: take their images from History
    private async recover(jobs: Job[]): Promise<void> {
        this.recovering = true;
        try {
            let found = 0, missing = 0;
            let files: { src: string; metadata: string | null }[] = [];
            if (hasPermission('view_image_history')) {
                try {
                    files = (await api.listImages('', RECOVER_DEPTH, 'Date', false)).files ?? [];
                }
                catch {
                    files = [];
                }
            }
            const known = new Set(this.outputs.map(o => o.src));
            // oldest job first, so each takes the images made right after the ones before it
            for (const job of [...jobs].reverse()) {
                const open = Object.values(job.slots).filter(s => !s.done);
                missing += open.length;
                const mine: OutputImage[] = [];
                for (const f of files) {
                    if (mine.length >= open.length) {
                        break;
                    }
                    const src = `${outputPrefix()}/${f.src}`;
                    // newest first: from the mark on, everything predates this job
                    if (job.mark !== undefined && src === job.mark) {
                        break;
                    }
                    const meta = parseMetadata(f.metadata);
                    const prompt = `${meta?.extra['original_prompt'] ?? meta?.params['prompt'] ?? ''}`;
                    if (known.has(src) || prompt.trim() !== job.prompt.trim()) {
                        continue;
                    }
                    known.add(src);
                    mine.push({ src, metadata: f.metadata, batch: `${open[mine.length].index}`, jobId: job.id, time: Date.now(), ratio: job.ratio, set: imageSetKey(job.id, open[mine.length].index, src, f.metadata) });
                }
                found += mine.length;
                if (mine.length) {
                    // the listing is newest first, like outputs
                    this.outputs = capOutputs([...mine, ...this.outputs]);
                    if (batchSettings.values.autoSwapImages || !this.current) {
                        this.current = mine[0];
                    }
                }
                for (const s of Object.values(job.slots)) {
                    s.done = true;
                }
                job.state = 'done';
                noteJobCompletion(job);
            }
            this.livePreview = null;
            this.jobs = this.jobs.filter((j, i) => j.state === 'running' || i < 12);
            if (files[0]) {
                this.newest = `${outputPrefix()}/${files[0].src}`;
            }
            this.savePending();
            this.pump();
            if (found) {
                ui.toast(`Picked up ${found} image${found === 1 ? '' : 's'} that finished while this page was away.`, 'success');
            }
            if (found < missing) {
                ui.toast('A generation ended while this page was away. Check History for its images.', 'info');
            }
        }
        finally {
            this.recovering = false;
        }
    }

    async generate(overrides: Record<string, any> = {}, withPresets = true, post?: (input: Record<string, any>) => void): Promise<void> {
        if (!paramState.loaded) {
            ui.toast('Parameters are still loading.', 'warning');
            return;
        }
        const input = paramState.buildInput(overrides);
        if (withPresets && presetState.current.length) {
            input['presets'] = [...presetState.current]; // classic getGenInput: server applies the current preset stack
        }
        post?.(input); // classic postCollectRun
        if (!(await ui.confirmHighRes(input))) {
            return;
        }
        if (!input['model']) {
            ui.toast('Pick a model first (Models tab or the model selector).', 'warning');
            return;
        }
        this.startJob(input, (on) => api.generateWS(input, on), !!overrides['_preview']);
    }

    currentInput(): Record<string, any> {
        const input = paramState.buildInput();
        if (presetState.current.length) {
            input['presets'] = [...presetState.current];
        }
        return input;
    }

    stream(baseParams: Record<string, any>, connect: (onMessage: (m: GenWSMessage) => void) => WSHandle): void {
        if (!paramState.loaded) {
            ui.toast('Parameters are still loading.', 'warning');
            return;
        }
        if (!baseParams['model']) {
            ui.toast('Pick a model first (Models tab or the model selector).', 'warning');
            return;
        }
        this.startJob({ ...baseParams }, connect, false);
    }

    private startJob(input: Record<string, any>, connect: (onMessage: (m: GenWSMessage) => void) => WSHandle, isPreview: boolean): void {
        if (batchSettings.values.autoClear && !isPreview) {
            this.outputs = []; // classic resetBatchIfNeeded
        }
        const images = Math.max(1, Number(input['images'] ?? 1));
        input['images'] = images;
        const id = ++jobCounter;
        const seed = input['seed'];
        const job: Job = {
            id,
            images,
            prompt: `${input['prompt'] ?? ''}`,
            started: Date.now(),
            lastMsg: Date.now(),
            state: 'running',
            slots: {},
            ratio: requestedRatio(input),
            key: JSON.stringify(Object.entries(input).filter(([k]) => k !== 'seed').sort(([a], [b]) => a.localeCompare(b))),
            seedKey: `${Number(seed) === -1 ? `random-${id}` : (seed ?? '')}|${input['variationseed'] ?? ''}`,
            input: { ...input },
            seed: '',
            metadata: null,
            intermediates: 0,
            preview: isPreview,
        };
        this.jobs.unshift(job);
        this.schedulePoll(2000);
        this.refreshStatus();
        const live = this.jobs[0];
        live.connect = connect;
        this.pump();
        this.savePending();
    }

    // a phone suspends the page when it locks, and a job held here would never be sent: there the server keeps the queue
    get serverQueue(): boolean {
        const m = ui.settings.queueMode;
        return m === 'server' || (m === 'auto' && touchDevice());
    }

    // held here, or on the server behind another job of ours
    isWaiting(job: Job): boolean {
        if (job.connect) {
            return true;
        }
        const started = (j: Job) => Object.values(j.slots).some(begun);
        return !job.detached && !started(job) && this.running.some(j => j !== job && started(j));
    }

    // the server can only interrupt the whole session, so one job can be stopped while it is the only one there
    canCancel(job: Job): boolean {
        return !!job.connect || !this.running.some(j => j !== job && !j.connect);
    }

    // one job on the server at a time: the next held job starts when the one before it ends or is cancelled
    private interrupting = false;

    private pump(): void {
        if (this.interrupting) {
            return;
        }
        const waiting = this.jobs.filter(j => j.state === 'running' && j.connect);
        if (this.serverQueue) {
            // server-side queue: every gen goes to the server at once, as before
            for (const j of [...waiting].reverse()) {
                this.launch(j);
            }
            return;
        }
        if (this.running.some(j => j.handle || j.detached)) {
            return;
        }
        const next = waiting[waiting.length - 1];
        if (next) {
            this.launch(next);
        }
    }

    private launch(live: Job): void {
        const connect = live.connect!;
        live.connect = undefined;
        const images = live.images;
        live.lastMsg = Date.now();
        if (!live.preview && touchDevice()) {
            void this.markHistory(live);
        }
        const slot = (bi: string): Slot => {
            const key = `${live.id}-${bi}`;
            if (!live.slots[key]) {
                live.slots[key] = { key, index: Number(bi), overall: 0, current: 0, step: 0, steps: 0, preview: null, done: false };
            }
            return live.slots[key];
        };
        for (let i = 0; i < images; i++) {
            slot(`${i}`);
        }
        let ended = false;
        live.handle = connect((m: GenWSMessage) => {
            if (live.detached) {
                return;
            }
            live.lastMsg = Date.now();
            live.watchUntil = undefined;
            if (m.socket_intention === 'close') {
                ended = true;
                noteJobCompletion(live); // classic internalHandleData on socket_intention close
            }
            if (m.status || m.backend_status || m.supported_features) {
                this.applyStatus(m as CurrentStatus);
            }
            if (m.gen_progress) {
                const s = slot(`${m.gen_progress.batch_index}`);
                s.overall = m.gen_progress.overall_percent ?? s.overall;
                const cur = m.gen_progress.current_percent ?? s.current;
                trackSteps(s, cur);
                s.current = cur;
                applyJobMetadata(live, m.gen_progress.metadata);
                if (m.gen_progress.preview) {
                    s.preview = m.gen_progress.preview;
                    this.livePreview = m.gen_progress.preview;
                }
            }
            if (m.image) {
                if (Number(m.image.batch_index) >= 0) {
                    const s = slot(`${m.image.batch_index}`);
                    s.done = true;
                    s.preview = null;
                }
                applyJobMetadata(live, m.image.metadata);
                // A message without a path must not become the current image (it would break the image views)
                if (m.image.image) {
                    const out: OutputImage = {
                        src: m.image.image,
                        metadata: m.image.metadata,
                        batch: `${m.image.batch_index}`,
                        jobId: live.id,
                        time: Date.now(),
                        ...outputKind(m.image.batch_index, m.image.metadata),
                        set: imageSetKey(live.id, Number(m.image.batch_index), m.image.image, m.image.metadata),
                        ratio: Number(m.image.batch_index) === -1 ? undefined : live.ratio,
                    };
                    if (out.intermediate) {
                        live.intermediates++;
                    }
                    if (!live.preview) {
                        this.outputs = capOutputs([out, ...this.outputs]);
                        if (!out.src.startsWith('data:') && !out.intermediate) {
                            this.newest = out.src;
                        }
                    }
                    const pick = this.previewPick;
                    if (pick && !out.intermediate && pick.jobId === live.id && pick.index === Number(m.image.batch_index)) {
                        // the picked preview finished: show its result
                        this.previewPick = null;
                        this.current = out;
                    }
                    // classic gotImageResult: swap unless Auto Swap To Images is off and something is shown
                    else if (!pick && (live.preview || batchSettings.values.autoSwapImages || !this.current)) {
                        this.current = out;
                    }
                    this.livePreview = null;
                }
            }
            if (m.discard_indices) {
                const discard = new Set(m.discard_indices.map(String));
                this.outputs = this.outputs.filter(o => !(o.jobId === live.id && discard.has(o.batch)));
            }
        });
        live.handle.done.then(() => {
            // closed without the server's goodbye and with images owed: the page lost the socket, not the job
            if (live.state === 'running' && !ended && Object.values(live.slots).some(s => !s.done)) {
                this.detach(live);
            }
            if (live.state === 'running' && !live.detached) {
                live.state = 'done';
            }
        }).catch((e) => {
            // a phone kills a background page's socket with an error, not a clean close; the server still has the job
            if (live.state === 'running' && !ended && e instanceof SwarmApiError && e.errorId === 'connection_lost' && Object.values(live.slots).some(s => !s.done)) {
                this.detach(live);
            }
            if (live.state === 'running' && !live.detached) {
                live.state = 'error';
                live.error = e instanceof Error ? e.message : String(e);
                ui.error(e);
            }
        }).finally(() => {
            live.handle = undefined;
            if (live.detached && live.state === 'running') {
                this.refreshStatus();
                return;
            }
            this.pump();
            for (const s of Object.values(live.slots)) {
                s.done = true;
            }
            if (this.previewPick?.jobId === live.id) {
                this.previewPick = null; // ended without a result (interrupted or failed)
            }
            if (!this.running.length) {
                this.livePreview = null;
            }
            this.jobs = this.jobs.filter((j, i) => j.state === 'running' || i < 12);
            this.savePending();
            this.refreshStatus();
        });
    }

    setForever(on: boolean): void {
        this.forever = on;
        clearInterval(this.foreverTimer);
        this.lastForeverParams = null;
        if (!on) {
            return;
        }
        const delay = Math.max(Math.round(parseFloat(`${userSettings.get('ui.generate.generateforeverdelay', '0.1', 'generateforeverdelay')}`) * 1000) || 0, 1);
        const minQueue = Math.max(1, parseInt(`${userSettings.get('ui.generate.generateforeverqueuesize', '1', 'generateforeverqueuesize')}`) || 1);
        this.foreverTimer = window.setInterval(() => {
            if (this.running.length >= minQueue || !paramState.loaded) {
                return;
            }
            const all = paramState.buildInput();
            if (all['seed'] != -1 && all['variationseed'] != -1) {
                const key = JSON.stringify(all);
                if (key === this.lastForeverParams) {
                    return;
                }
                this.lastForeverParams = key;
            }
            this.generate();
        }, delay);
    }

    previews = $state(false);
    private previewTimer: number | undefined;
    private lastPreviewParams: string | null = null;

    async setPreviews(on: boolean): Promise<void> {
        clearInterval(this.previewTimer);
        this.lastPreviewParams = null;
        if (on && !presetState.get('Preview')) {
            const lcm = (paramState.byId['loras']?.values ?? []).find(m => m.toLowerCase().includes('sdxl_lcm'));
            if (lcm && await ui.ask('Create an LCM Preview preset?', `Generate Previews uses a preset named "Preview", which you don't have.\nYou have a LoRA named "${lcm}" - create an LCM Preview preset from it?`, { confirmLabel: 'Create', danger: false })) {
                try {
                    await api.addNewPreset('Preview', '(Auto-generated) LCM Preview Preset, used when "Generate Previews" is clicked',
                        { loras: lcm, loraweights: '1', steps: 4, cfgscale: 1, sampler: 'lcm', scheduler: 'normal' });
                    await presetState.load();
                }
                catch (e) {
                    ui.error(e);
                    return;
                }
            }
            else if (!(await ui.ask('Generate previews without a Preview preset?', 'Generate Previews works best with a preset named "Preview" (eg an LCM or Turbo setup), which you don\'t have.\nGenerate previews with your current parameters anyway?', { confirmLabel: 'Generate anyway', danger: false }))) {
                return;
            }
        }
        this.previews = on;
        if (!on) {
            return;
        }
        if (Number(paramState.values['seed']) === -1) {
            paramState.values['seed'] = 1;
            paramState.schedulePersist();
        }
        this.previewTimer = window.setInterval(() => {
            if (!this.running.length && paramState.loaded) {
                this.genOnePreview();
            }
        }, 100);
    }

    private genOnePreview(): void {
        const key = JSON.stringify(paramState.buildInput());
        if (key === this.lastPreviewParams) {
            return;
        }
        this.lastPreviewParams = key;
        const overrides: Record<string, any> = {};
        const preset = presetState.get('Preview');
        for (const [k, raw] of Object.entries(preset?.param_map ?? {})) {
            if (!paramState.byId[k]) {
                continue;
            }
            let val: any = raw;
            const cur = paramState.values[k];
            if (typeof val === 'string' && val.includes('{value}')) {
                val = val.replace('{value}', `${cur ?? ''}`);
            }
            else if ((k === 'loras' || k === 'loraweights') && cur && (!Array.isArray(cur) || cur.length)) {
                val = `${Array.isArray(cur) ? cur.join(',') : cur},${val}`;
            }
            overrides[k] = val;
        }
        overrides['_preview'] = true;
        overrides['donotsave'] = true;
        overrides['images'] = 1;
        for (const p of paramState.params) {
            if (p.do_not_preview) {
                overrides[p.id] = null;
            }
        }
        this.generate(overrides, false);
    }

    // classic gotImageResult for AddImageToHistory
    addOutput(src: string, metadata: string | null): void {
        const out: OutputImage = { src, metadata, batch: '0', jobId: -1, time: Date.now() };
        this.outputs = capOutputs([out, ...this.outputs]);
        if (batchSettings.values.autoSwapImages || !this.current) {
            this.current = out;
        }
    }

    pickPreview(jobId: number, index: number): void {
        this.previewPick = { jobId, index };
    }

    // running queue item: its first unfinished image, else the first one
    pickJobPreview(job: Job): void {
        const slots = Object.values(job.slots).filter(s => s.index >= 0).sort((a, b) => a.index - b.index);
        const slot = slots.find(s => !s.done) ?? slots[0];
        this.previewPick = { jobId: job.id, index: slot?.index ?? 0 };
    }

    setCurrent(src: string, metadata: string | null, batch = 'history', thumb?: string): void {
        this.previewPick = null;
        this.current = { src, metadata, batch, jobId: 0, time: Date.now(), thumb };
        this.livePreview = null;
    }

    // classic removeImageBlockFromBatch: drop from the output list, not from disk
    clearCurrent(): void {
        this.current = null;
    }

    clearFromBatch(srcs: string[]): void {
        const drop = new Set(srcs);
        if (!drop.size) {
            return;
        }
        if (this.current && drop.has(this.current.src)) {
            const ord = this.ordered;
            const i = ord.findIndex(o => o.src === this.current!.src);
            let next: OutputImage | null = null;
            for (let k = i - 1; k >= 0; k--) {
                if (!drop.has(ord[k].src)) {
                    next = ord[k];
                    break;
                }
            }
            if (!next) {
                for (let k = i + 1; k < ord.length; k++) {
                    if (!drop.has(ord[k].src)) {
                        next = ord[k];
                        break;
                    }
                }
            }
            this.current = next;
        }
        if (ui.fullView && drop.has(ui.fullView.src)) {
            ui.fullView = null;
        }
        this.outputs = this.outputs.filter(o => !drop.has(o.src));
    }

    async interruptJob(job: Job): Promise<void> {
        if (job.state !== 'running') {
            return;
        }
        if (this.running.length <= 1) {
            await this.interrupt(false);
            return;
        }
        job.state = 'interrupted';
        noteJobCompletion(job);
        job.connect = undefined;
        const launched = (!!job.handle || !!job.detached) && this.canCancel(job);
        job.handle?.close();
        if (launched) {
            // only this job is on the server, so interrupting the session stops just it
            this.interrupting = true;
            try {
                await api.interruptAll(false);
            }
            catch (e) {
                ui.error(e);
            }
            this.interrupting = false;
        }
        this.pump();
        this.savePending();
        this.refreshStatus();
    }

    async interrupt(allSessions = false): Promise<void> {
        this.setForever(false);
        if (this.previews) {
            this.setPreviews(false);
        }
        // mark first so a close that arrives during the request counts as interrupted
        const jobs = [...this.running];
        for (const j of jobs) {
            j.state = 'interrupted';
        }
        try {
            await api.interruptAll(allSessions);
        }
        catch (e) {
            ui.error(e);
        }
        for (const j of jobs) {
            noteJobCompletion(j);
            j.connect = undefined;
            j.handle?.close();
        }
        this.savePending();
        this.livePreview = null;
        this.refreshStatus();
    }

    clearQueueHistory(): void {
        this.jobs = this.jobs.filter(j => j.state === 'running');
    }
}

export const gen = new GenState();
