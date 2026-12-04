# Mobile layout

The Generate page (and a few shared chrome bits) switch at `max-width: 768px` (`MOBILE_MQ` / `ui.mobile` in `ui.svelte.ts`). Portrait-only tweaks also require `orientation: portrait` (`PORTRAIT_MQ` / `ui.portrait`). Above 768px the desktop splitters are unchanged.

Flags and open-panel state live on `ui` (`paramsOpen`, `batchOpen`, `bottomOpen`, `promptSheet`). Leaving the 768px breakpoint closes them all; leaving Generate closes Params, Output and the prompt sheet, and keeps the browser tab for the way back. `ui.openBottom()` increments `bottomOpenReq`, which the Generate page treats as a request to show that browser.

## Top bar

`TopBar.svelte` replaces the page tabs with a hamburger `Menu` of every page, with section headers for Utilities / Server / Settings (no submenus). Hold the hamburger to open the menu, then slide onto a page and release to enter it (AhaKit `Menu` `holdOpen`). The menu uses AhaKit `Menu` `dense` (a two-column grid). If Classic UI is not hidden in settings, it is the last item in this menu and is omitted from the bar.

A back arrow (`arrow-left`) sits before the hamburger on every page except Generate and returns to Generate. It is not rendered on Generate, where the tab bar does the navigating.

Queue and account still use the desktop `Popover`, with `class="as-modal"` so the panel uses the modal fill (`--color-raised`; OreUI keeps its own modal colour). On mobile they `pin` to the top of the viewport, just under `--app-top`: the queue popover is 65dvh tall and contains backend status, overall generation progress, and the queue list; the account popover is `pinHeight="auto"` (up to 50dvh). If there are more than two API key fields, the rest sit in a collapsed "More keys" group. A thin progress bar still runs along the bottom of the top bar while generating.

`--app-top` is the measured height of the top bar, set on `document.documentElement`.

## Generate page

`GeneratePage.svelte` renders `MobileGenerate.svelte` on mobile and the desktop splitters otherwise. The mobile page is one content area above a fixed dock:

- **Content area.** The current image (`.mid`) is always mounted. Parameters and Output are `ScreenPanel`s over it; the browsers (History, Models, ...) are a plain fixed container over it holding `BottomBar` (which renders only its content on mobile). All three are portaled to `document.body` and span from the top bar down to the dock (`height: calc(100dvh - var(--app-top) - var(--dock-h))`).
- **Dock** (`MobileDock.svelte`), always visible and always in the same place: a one-line prompt preview, the Generate row, and the tab bar. `--dock-h` is its measured height, set on `document.documentElement`. Toasts anchor above it (`data-toast-anchor`).

The dock is why Generate never moves: nothing opens over it, and its height does not depend on the tab.

### Tabs

The tab bar has Params, Image, Output, History and More. The active tab is derived from the existing flags, so the rest of the app keeps using them: `ui.paramsOpen` → Params, `ui.batchOpen` → Output, `ui.bottomOpen` → History when `ui.bottomTab` is `history`, else More; none → Image. `show()` in `MobileGenerate.svelte` is the only place that sets them together. `ui.openBottom(tab)` (Add LoRA, View In History) is routed through it.

More is a `Menu` of the other browsers (`bottomTabs()` in `lib/state/bottomTabs.ts`, shared with the desktop tab row), then Image Editor and Compare. While a browser from it is open, the tab shows that browser's name.

Tab taps switch instantly (`ScreenPanel` `instant`): a tab is pressed dozens of times a session, so the slide is reserved for the finger-tracked swipe.

### Prompt

The dock's prompt row shows the current prompt on one line and opens `PromptSheet.svelte`: the regular `PromptBox` in a panel anchored under the top bar, with Done and Generate. It is top-anchored so the software keyboard, which covers the bottom of the screen, never covers the field. Generate there closes the sheet and starts generating.

`PromptBox` uses element ids, so only one is mounted: while `ui.promptSheet` is set, `ParamPanel` leaves its own out.

On a coarse pointer, plain Enter in the prompt is a new line: a touch keyboard has no Shift+Enter, so classic's Enter-generates would fire on every line break. Ctrl/⌘+Enter still generates.

### Parameters, Output, image

`ParamPanel` gets `ModelBar` (model, current presets, LoRAs) at the top on mobile; on desktop the same component sits in the bottom strip.

The Output panel uses a 3-column grid in portrait, or 2 columns when the output image size is 160px or larger. Cards use each image's aspect ratio rather than a fixed row height. Its clear button is a labelled "Clear list" beside the title, away from the options button, and asks first (the desktop icon button still clears at once, like classic).

In the image area the image and its metadata scroll together; the prompt and the values in the metadata can be selected (the rest of the app turns selection off on touch), and the metadata block is `data-no-swipe` so dragging a selection handle does not swipe to another tab. The More menu has Copy Prompt. Also here: the action buttons sit above the metadata in one row that wraps if it must (`ImageActions` `rail`; Star is icon-only there). The empty state has no floating Image Editor / Compare buttons; they are in More. Overall generation progress is not shown here; it belongs in the queue popover.

The full-size image viewer (`FullView.svelte`) keeps its action buttons in a wrapping row and a square close button, over an opaque backdrop. On mobile the picture can be dragged at any zoom (up to half a screen past its edge) and pinched down to half size, so any part of it can be moved clear of the buttons; a double tap puts it back. An eye button hides the action buttons and the previous/next arrows, leaving itself and close.

## Swipes

`lib/util/swipe.ts` is an action for touch and pen only (not mouse). `only: 'x'` or `'y'` claims just that axis. It ignores inputs, the image editor (`.ed`), AhaKit modals (`.ui-modal`), sliders, and `[data-no-swipe]`. A gesture that can still scroll its container is left to native scroll (with 4px slack at the edges). Once a swipe is captured, `preventDefault` runs so the browser does not take over. The trigger distance is 56px after an 8px axis lock. Horizontal swipes that start in the 32px screen edges also call `preventDefault` immediately, so they are not treated as browser back/forward.

Swipes are a shortcut for the two tabs next to Image, never the only way anywhere:

- on the image area, right opens Params and left opens Output (their places in the tab bar)
- on an open Params panel, left closes it; on Output, right

Panels follow the finger while dragging, then snap. A fling (velocity of at least 0.3) or a drag of at least 40px or 15% of the travel (whichever is smaller) opens or closes in the direction of the move; a shorter drag snaps back.

There are no vertical swipes: the browsers are tabs, not a drawer.

## Browsers

On mobile, browser tabs mount lazily: the tab switch paints first (two animation frames), then the grid mounts. After that, the current tab and the previous one stay mounted while hidden (`inert`, `content-visibility: hidden`); older tabs unmount. `VirtualGrid` keeps its last visible window when hidden.

History and Models keep the folder tree inside the browser, over the grid. Swiping right on the list slides it in from the left. On History, the current breadcrumb folder (`Breadcrumb` `oncurrent`, mobile only) opens it too. Swipe either way again, the close button, or choosing a folder closes it.

Filter rows on History, Models, Presets and Simple are a full-width search plus a filter toggle (`browser/FilterMore.svelte`); the toggle shows the remaining controls on their own wrapped lines. On desktop `FilterMore` renders its children inline, so the row is unchanged.

History on mobile:

- tapping an image makes it current and returns to the Image tab
- holding one opens the image menu (`BrowserCard` `onlongpress`; iOS never fires `contextmenu`), which has Reuse Parameters, Star, Delete and the rest
- the per-thumbnail star and delete buttons are not shown; Select mode does bulk star and delete, and a starred image keeps a small marker

## Leaving the page mid-generation

A phone suspends a background page and drops its sockets. The server does not cancel anything: it finishes the job and saves the images. `gen.svelte.ts` handles the return:

- A job whose socket closed without the server's `socket_intention: close` and with images still owed is `detached`, not finished. It stays in the queue as "still running on the server" and its Output placeholder reads "On server".
- A socket can also look open and be dead. After at least 3s in the background a running job is watched: if the server reports live generations and nothing arrives on the socket for 15s, or the server reports the session idle while the job still looks busy, it is detached too.
- Once the status poll reports the session idle twice in a row, `recover()` lists History newest first and gives each detached job the newest images with its prompt that are not already in Output, then marks it done. A toast says how many were picked up, or to check History when none matched (Do Not Save images cannot be recovered).

Live progress for the time away is not recoverable; SwarmUI has no way to re-attach to a running job's stream.

## Progress

The server sends only a fraction for the running node, not a step number. `trackSteps()` recovers the node's step count from the size of one increment (`1 / delta`) and shows `step 12/28` in the queue and `44% · 12/28` on the Output placeholder. With several images in flight the queue falls back to a percentage. This applies on desktop too.

## Touch

`styles/touch.css` applies at `(pointer: coarse) and (max-width: 768px)`: every `.ctl`, input, stepper, toggle and menu row is a 44px target. Number steppers sit side by side (`--size-steps`). The few small inline buttons (metadata copy, the negative-prompt toggle, the image-input clear) keep their size and get a larger hit area from an `::after`. Generate is 52px.

Hover styles never apply on touch. `hoverGate()` in `vite.config.ts` is a PostCSS step that wraps every rule with `:hover` in `@media (hover: hover) and (pointer: fine)` at build time, so the source keeps plain `:hover`. Press feedback comes from `:active`.

`App.svelte` copies the top bar's colour into `meta[name=theme-color]` whenever the theme changes.

## Browser formats

In portrait, `formatOptions(true)` / `coerceFormat` / `formatLayout` in `lib/util/browserFormat.ts` (and the matching `.bf-thumbs` rules in `styles/browser.css`) apply:

- Small / default / big thumbnails are 4 / 3 / 2 columns
- Thumbnails show one line of label at 12px. History shows the prompt there (the file name when there is none)
- Cards and Big Cards are hidden; they display as Small Cards (labelled "Cards") without writing that coercion to localStorage

History, Models, Presets and Simple pass `ui.portrait` into those helpers and into `VirtualGrid` (`rowExtra` sizes thumbnail rows from the column width).

## AhaKit behaviour on a narrow screen

These are general, not Generate-only:

- `Dropdown` does not autofocus its search field at `max-width: 768px`.
- `Modal` (when `dismissable`, and not a side `Drawer`) can be dragged down to close, from the header or from the body when `scrollTop` is 0. The threshold is 80px or 20% of the panel height. The image editor uses `dismissable={false}`, so it is not dismissed this way.
- All text fields — single-line inputs and textareas — are 16px on coarse pointers, so iOS Safari does not zoom on focus. On desktop, textareas stay at `--text-ui` (13px).
- `App.svelte` sets `overscroll-behavior-x: none` on `.app` at 768px.

## Browser back/forward

`lib/util/navGestures.ts` (`installNavGuard` from `App.svelte`) blocks:

- Alt+Left / Alt+Right, except in inputs, textareas, selects, contenteditable, and the image editor
- mouse buttons 3 and 4
- horizontal edge swipes on mobile, except those already handled by `data-swipe` or a horizontally scrolling ancestor

In-app hash navigation and native undo in the prompt box are left alone.

Installed as a PWA, the app never writes to the URL: `ui.syncHash()` keeps the hash in `localStorage` instead of pushing history entries (so there is nothing to go back or forward to), and `openExternal()` opens Classic UI in a new tab. Sign in, sign out and impersonate stay in the app (the original SwarmUI `/Login` page is unchanged). `parseHash()` reads the stored hash on boot.
