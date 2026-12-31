# Mobile layout

The Generate page (and a few shared chrome bits) switch at `max-width: 768px` (`MOBILE_MQ` / `ui.mobile` in `ui.svelte.ts`). Portrait-only tweaks also require `orientation: portrait` (`PORTRAIT_MQ` / `ui.portrait`). Above 768px the desktop splitters are unchanged.

Flags and open-panel state live on `ui` (`paramsOpen`, `batchOpen`, `bottomOpen`, `promptSheet`). Leaving the 768px breakpoint closes them all; leaving Generate closes Params, Output and the prompt sheet, and keeps the browser tab for the way back. `ui.openBottom()` increments `bottomOpenReq`, which the Generate page treats as a request to show that browser.

## Top bar

`TopBar.svelte` replaces the page tabs with a hamburger `Menu` of every page, with section headers for Utilities / Server / Settings (no submenus). Hold the hamburger to open the menu, then slide onto a page and release to enter it (AhaKit `Menu` `holdOpen`). The menu uses AhaKit `Menu` `dense` (a two-column grid). If Classic UI is not hidden in settings, it is the last item in this menu and is omitted from the bar.

A back arrow (`arrow-left`) sits before the hamburger on every page except Generate and returns to Generate. It is not rendered on Generate, where the tab bar does the navigating.

Queue and account still use the desktop `Popover`, with `class="as-modal"` so the panel uses the modal fill (`--color-raised`; OreUI keeps its own modal colour). On mobile they `pin` to the top of the viewport, just under `--app-top`: the queue popover is 65dvh tall and contains backend status, overall generation progress, and the queue list; the account popover is `pinHeight="auto"` (up to 50dvh). If there are more than two API key fields, the rest sit in a collapsed "More keys" group. A thin progress bar still runs along the bottom of the top bar while generating.

The Queue button shows the backend and queue state on every width, desktop included: a border and a light tint in the state's colour around the status dot, "Queue", and the state in words (Ready, Loading, `44%`, `2 · 44%`, On server, Warning, Error). Ready, Error and Connecting use a dimmed border so the working states stand out; Disconnected is a filled pill reading "Offline" with no "Queue". The state word is dropped where the bar is tight: under 360px, on a phone page with a back arrow under 480px, and on desktop windows under 1100px. There an error keeps its word and drops "Queue" instead. On touch the pill is drawn slimmer than its 44px target.

`--app-top` is the measured height of the top bar, set on `document.documentElement`.

## Generate page

`GeneratePage.svelte` renders `MobileGenerate.svelte` on mobile and the desktop splitters otherwise. The mobile page is one content area above a fixed dock:

- **Content area.** The current image (`.mid`) is always mounted. Parameters and Output are `ScreenPanel`s over it; the browsers (History, Models, ...) are a plain fixed container over it holding `BottomBar` (which renders only its content on mobile). All three are portaled to `document.body` and span from the top bar down to the dock (`height: calc(100dvh - var(--app-top) - var(--dock-h))`).
- **Dock** (`MobileDock.svelte`), always visible and always in the same place: a one-line prompt preview with a `+` button beside it, the Generate row, and the tab bar. `--dock-h` is its measured height, set on `document.documentElement`. Toasts anchor above it (`data-toast-anchor`).

The dock is why Generate never moves: nothing opens over it, and its height does not depend on the tab. It only grows by one row of thumbnails while images are attached (below).

### Tabs

The tab bar has History, Params, Image, Output and More: Image is the middle tab, with Params and Output on the sides they swipe in from. The active tab is derived from the existing flags, so the rest of the app keeps using them: `ui.paramsOpen` → Params, `ui.batchOpen` → Output, `ui.bottomOpen` → History when `ui.bottomTab` is `history`, else More; none → Image. `show()` in `MobileGenerate.svelte` is the only place that sets them together. `ui.openBottom(tab)` (Add LoRA, View In History) is routed through it.

More is a `Menu` of the other browsers (`bottomTabs()` in `lib/state/bottomTabs.ts`, shared with the desktop tab row), then Image Editor and Compare. While a browser from it is open, the tab shows that browser's name.

### Pickers and the way back

Choosing a model or adding LoRAs is a side trip from the tab you are on, so it does not change tab. `ui.pick(tab)` (the `+ LoRA` button, the `+` menu's model and LoRA rows, Add LoRA in the prompt menu) opens that browser as a sheet over the current tab: the tab bar keeps showing where you were, and a header has a back button named after that tab and a title. The LoRA picker also has Done with the count and lists the added LoRAs with their weights (`LoraBar`); the model picker closes itself once a model is taken. Any tab in the dock leaves the picker too. On desktop `ui.pick` is `ui.openBottom`. `ui.baseBottomTab` is the browser tab underneath an open picker.

Cards in the model browsers have no button for their main action, so on mobile the picture carries a mark saying what a tap does or has done: `+ Add` / `✓ Added` for LoRAs, embeddings and wildcards, `Use` / `✓ In use` for models and VAEs (`BrowserCard` `mark`).

A tap on a History image goes to the Image tab and leaves a `← History` button on the image (`ui.backTo`), which returns to History at the same scroll position. It goes away once you move by tab or the image changes.

Tab taps switch instantly (`ScreenPanel` `instant`): a tab is pressed dozens of times a session, so the slide is reserved for the finger-tracked swipe.

### LoRA list

On a phone `LoraBar` shows one short pill per LoRA (file name without its folder, cut with an ellipsis, then the weight), two to a row, in a list that scrolls after two and a half rows. Long names no longer take a row each or push their controls off the screen. Tapping a pill opens a sheet with the full name, the weight, where it applies, Details and Remove. Desktop keeps the chips with inline controls.

### Prompt

The dock's prompt row shows the current prompt on one line and opens `PromptSheet.svelte`: the regular `PromptBox` in a panel anchored under the top bar, with Done and Generate. It is top-anchored so the software keyboard, which covers the bottom of the screen, never covers the field. Once the browser reports the keyboard (`visualViewport` shorter than the page by more than 80px) the sheet reaches down to it, so Done and Generate sit on the keyboard, nothing of the page shows between, and a long prompt cannot push the buttons under it. Generate there closes the sheet and starts generating.

`PromptBox` uses element ids, so only one is mounted: while `ui.promptSheet` is set, `ParamPanel` leaves its own out.

The iOS keyboard's own Done only blurs the field. On a coarse pointer the sheet treats a blur with no tap anywhere in the last 700ms as that button and closes, the same as its Done.

The `+` beside the preview is a `Menu`: the current model (opens the Models browser), LoRAs with their count (opens the LoRA browser), Add prompt image and Set init image (both file pickers). Attached prompt images and an active init image show as 56px thumbnails in a strip above the prompt row, each with a remove button; the init image carries an "Init" tag. The helpers are in `lib/state/actions.ts` (`initImageFromFile`, `activeInitImage`, `clearInitImage`, `promptImagesFromFiles`).

On a coarse pointer, plain Enter in the prompt is a new line: a touch keyboard has no Shift+Enter, so classic's Enter-generates would fire on every line break. Ctrl/⌘+Enter still generates.

### Parameters, Output, image

`ParamPanel` gets `ModelBar` (model, current presets, LoRAs) at the top on mobile; on desktop the same component sits in the bottom strip. On mobile a `+ LoRA` button shares the model's row and the LoRA chips get a row only when there are any, so an unused LoRA list takes no height.

The Output panel uses a 3-column grid in portrait, or 2 columns when the output image size is 160px or larger. Cards use each image's aspect ratio rather than a fixed row height. Its clear button is a labelled "Clear list" beside the title, away from the options button, and asks first (the desktop icon button still clears at once, like classic).

In the image area the image and its metadata scroll together; the prompt and the values in the metadata can be selected (the rest of the app turns selection off on touch), and the metadata block is `data-no-swipe` so dragging a selection handle does not swipe to another tab. The More menu has Copy Prompt. Also here: the action buttons sit above the metadata in one row that wraps if it must (`ImageActions` `rail`; Star is icon-only there). With no image on screen, an "Image tools" menu in the top corner holds Image Editor and Compare (`lib/state/imageTools.ts`); the same entries stay in More, which is the way to them once an image fills the area. Two slim tabs on the left and right edges open Params and Output: they are the visible hint for the swipes and work as buttons. Overall generation progress is not shown here; it belongs in the queue popover.

The full-size image viewer (`FullView.svelte`) keeps its action buttons in a wrapping row and a square close button, over an opaque backdrop. On mobile the picture can be dragged at any zoom (up to half a screen past its edge) and zoomed in freely but not below 100%, so any part of it can be moved clear of the buttons; a double tap puts it back. An eye button hides the action buttons and the previous/next arrows, leaving itself and close.

## Swipes

`lib/util/swipe.ts` is an action for touch and pen only (not mouse). `only: 'x'` or `'y'` claims just that axis. It ignores inputs, the image editor (`.ed`), AhaKit modals (`.ui-modal`), sliders, and `[data-no-swipe]`. A gesture that can still scroll its container is left to native scroll (with 4px slack at the edges). Once a swipe is captured, `preventDefault` runs so the browser does not take over. The trigger distance is 56px after an 8px axis lock. Horizontal swipes that start in the 32px screen edges also call `preventDefault` immediately, so they are not treated as browser back/forward.

That is too late for iOS Safari, which starts its own back swipe from the side of the screen before any move is reported: the app's sheet and the previous page then slide in together. `guardEdge` (the image area and the two side panels) takes a touch that lands within 24px of either side at `touchstart` instead. The browser then gives that touch no scroll and no click, so the action does both by hand: a vertical drag scrolls the nearest scroll area, and a tap is passed on as a click. A `[data-no-swipe]` area is not opted out inside that strip, or the back swipe would still run there.

Swipes are a shortcut for the two tabs next to Image, never the only way anywhere:

- on the image area, right opens Params and left opens Output (their places in the tab bar)
- when the picture on screen belongs to a list of more than one (the Output list, or the History grid it was opened from), a swipe that starts on the picture pages through that list instead: left for the next, right for the previous, with a short pull and spring back at either end. A swipe from the side of the screen, or on the details below the picture, still opens the sheets, and so do the edge tabs
- in the full-screen viewer, a picture at rest (not zoomed, not moved) pages the same way on a sideways drag and closes on a downward one (100px or a flick; less springs back). Zoomed in, any drag moves the picture. The desktop viewer closes on a downward drag too, with its own handler (`pullDown`)
- on an open Params panel, left closes it; on Output, right

Panels follow the finger while dragging, then snap. A fling (velocity of at least 0.3) or a drag of at least 40px or 15% of the travel (whichever is smaller) opens or closes in the direction of the move; a shorter drag snaps back.

There are no vertical swipes: the browsers are tabs, not a drawer.

## Browsers

On mobile, browser tabs mount lazily: the tab switch paints first (two animation frames), then the grid mounts. After that, the current tab and the previous one stay mounted while hidden (`inert`, `content-visibility: hidden`); older tabs unmount. `VirtualGrid` keeps its last visible window when hidden.

History and Models keep the folder tree inside the browser, over the grid. Swiping right on the list slides it in from the left. On History, the current breadcrumb folder (`Breadcrumb` `oncurrent`, mobile only) opens it too. Swipe either way again, the close button, or choosing a folder closes it.

Filter rows on History, Models, Presets and Simple are a full-width search plus a filter toggle (`browser/FilterMore.svelte`); the toggle shows the remaining controls on their own wrapped lines. On desktop `FilterMore` renders its children inline, so the row is unchanged.

History on mobile:

- tapping an image makes it current and goes to the Image tab, which shows a button back to History. The thumbnail the grid already holds stands in until the full image has loaded (`OutputImage.thumb`), in a fresh `<img>`, so the previous picture is never shown in between
- holding one opens the image menu (`BrowserCard` `onlongpress`; iOS never fires `contextmenu`). On mobile the less used actions (`RARE_ON_PHONE` in `lib/state/imageMenu.ts`) fold into a More submenu so the menu fits without scrolling and Delete is always its last visible row. A menu opened at a point slides up to fit (`placePopover`)
- the per-thumbnail star and delete buttons are not shown; Select mode does bulk star and delete, and a starred image keeps a small marker

## Leaving the page mid-generation

A phone suspends a background page and drops its sockets. The server does not cancel anything: it finishes the job and saves the images. `gen.svelte.ts` handles the return:

- A job whose socket closed without the server's `socket_intention: close` and with images still owed is `detached`, not finished. It stays in the queue as "still running on the server" and its Output placeholder reads "On server".
- A socket can also look open and be dead. After at least 3s in the background a running job is watched: if the server reports live generations and nothing arrives on the socket for 15s, or the server reports the session idle while the job still looks busy, it is detached too.
- A socket that fails with an error after the request was sent rejects with `connection_lost` (`requestWS`). That is how a real phone usually drops it, and it detaches the job the same way instead of failing it. A server error message still fails the job.
- Once the status poll reports the session idle twice in a row, `recover()` lists History newest first and gives each detached job the newest images with its prompt that are not already in Output, then marks it done. A toast says how many were picked up, or to check History when none matched (Do Not Save images cannot be recovered).

On touch devices the running jobs are also kept in `localStorage` (`ahaswarm.pendingJobs`: prompt, open slots, start time), so a reload or a page the browser discarded brings them back as detached jobs and collects their images the same way. Entries older than an hour are dropped. Each job remembers the newest History file from when it started (`mark`), so recovery never takes an older image that happens to have the same prompt.

Live progress for the time away is not recoverable; SwarmUI has no way to re-attach to a running job's stream.

## Progress

The server sends two fractions: `overall_percent`, the share of workflow nodes finished, and `current_percent`, how far the running node is. The first is most of the way there before sampling starts (loading and encoding are most of the nodes) and then stands still, which read as "70% at step 1". So the step count is the progress shown: `trackSteps()` recovers the node's step count from the size of one increment (`1 / delta`), and `slotLabel()` gives `12/28`, or `Starting` before the first step and `Working` between stages. The Queue button, the Generate button, the Output placeholder and the queue row all use it, and the bar under the top bar follows the steps (`slotShown()`). With several images being worked on at once the label is the average of their step progress as a percentage. This applies on desktop too.

## Tablets

`ui.tablet` is a touch device wider than a phone. It gets upstream's desktop layout with swipes (`GeneratePage`): the bottom drawer snaps open or closed, and sideways swipes hide and show the Parameters and Output panels. `ui.bottomOpen` follows the drawer there but means a tab on a phone, so `GeneratePage` clears it when the width crosses over. Upstream styles read the mode from the root (`data-mobile`, `data-tablet`, `data-portrait`) instead of media queries; new phone rules here should too.

The image menu differs by mode: desktop and tablet use upstream's submenus (View, Upscale and Refine, Copy, Open), a phone keeps one list of about nine rows with the rest under More.

## Queue mode

`ui.settings.queueMode` is `auto` by default (upstream has only `client` and `server`). `client` holds each job in the browser until the one before it ends, so any job can be cancelled on its own. `server` sends them all at once. `auto` is `server` on a touch device (`gen.serverQueue`): iOS suspends the page when the phone locks, and a job held in the browser would never be sent. The server can only interrupt a whole session, so with several jobs on it the single cancel button is disabled (`gen.canCancel()`); alone, a job can be cancelled.

Jobs behind another one read `queued` (`gen.isWaiting()`) and stay out of the progress figure, so the buttons show the step count of the job being worked on. Recovery (`resume`, `reconcile`, `savePending`) skips held jobs: they were never on the server.

## Queue list

On mobile a queue row with both buttons puts info over cancel in a column at the right edge; the text and the progress bar stop short of it. The AM/PM of the start time is set smaller so the time stays on one line.

## Touch

`styles/touch.css` applies at `(pointer: coarse) and (max-width: 768px)`: every `.ctl`, input, stepper, toggle and menu row is a 44px target. Number steppers sit side by side (`--size-steps`). The few small inline buttons (metadata copy, the negative-prompt toggle, the image-input clear) keep their size and get a larger hit area from an `::after`. Generate is 52px. The info and toggle controls in a parameter's label row are drawn at 28px with the hit area extended upward, so a parameter row is about 80px rather than 96px.

Hover styles never apply on touch. `hoverGate()` in `vite.config.ts` is a PostCSS step that wraps every rule with `:hover` in `@media (hover: hover) and (pointer: fine)` at build time, so the source keeps plain `:hover`. Press feedback comes from `:active`.

`App.svelte` copies the top bar's colour into `meta[name=theme-color]` whenever the theme changes.

## Browser formats

In portrait, `formatOptions(true)` / `coerceFormat` / `formatLayout` in `lib/util/browserFormat.ts` (and the matching `.bf-thumbs` rules in `styles/browser.css`) apply:

- Small / default / big thumbnails are 4 / 3 / 2 columns
- Thumbnails show one line of label at 12px. History shows the prompt there (the file name when there is none)
- Cards and Big Cards are hidden; they display as Small Cards (labelled "Cards") without writing that coercion to localStorage

On mobile a card's action buttons stack in a column at its right edge and the description wraps beside them instead of running under them.

History, Models, Presets and Simple pass `ui.portrait` into those helpers and into `VirtualGrid` (`rowExtra` sizes thumbnail rows from the column width).

## AhaKit behaviour on a narrow screen

These are general, not Generate-only:

- `Dropdown` does not autofocus its search field at `max-width: 768px`.
- `Modal` (when `dismissable`, and not a side `Drawer`) can be dragged down to close, from the header or from the body when `scrollTop` is 0. The threshold is 80px or 20% of the panel height. The image editor uses `dismissable={false}`, so it is not dismissed this way.
- All text fields — single-line inputs and textareas — are 16px on coarse pointers, so iOS Safari does not zoom on focus. On desktop, textareas stay at `--text-ui` (13px).
- `App.svelte` sets `overscroll-behavior-x: none` on `.app` at 768px.

`lib/state/imgNav.svelte.ts` holds the list: `gen.ordered` for an Output picture, otherwise the History grid as shown (set by `HistoryPage`, phone only). Stepping keeps the "← History" button and the viewer on the new picture. On a phone those arrows are slim tabs on the screen edges; they leave while the picture is zoomed or moved and fade after 5s without a touch. The viewer's previous/next arrows use the same list, so they now appear for History pictures on a phone too.

## Browser back/forward

`lib/util/navGestures.ts` (`installNavGuard` from `App.svelte`) blocks:

- Alt+Left / Alt+Right, except in inputs, textareas, selects, contenteditable, and the image editor
- mouse buttons 3 and 4
- horizontal edge swipes on mobile, except those already handled by `data-swipe` or a horizontally scrolling ancestor

In-app hash navigation and native undo in the prompt box are left alone.

## Simple tab

The Simple tab still needs its own mobile overhaul: use the sidebars and their gestures (the `ScreenPanel`s, edge chevrons, and swipes above) for the inputs and the result. In mobile mode `SimplePage.svelte` currently stacks the input column above the result and scrolls the page. The workflow-list filter row already scrolls on one line, same as History and Models.

Installed as a PWA, the app never writes to the URL: `ui.syncHash()` keeps the hash in `localStorage` instead of pushing history entries (so there is nothing to go back or forward to), and `openExternal()` opens Classic UI in a new tab. Sign in, sign out and impersonate stay in the app (the original SwarmUI `/Login` page is unchanged). `parseHash()` reads the stored hash on boot.
