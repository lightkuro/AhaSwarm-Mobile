const C = "shell-fa923e6a1b75", ASSETS = ["assets/BatchTool-DRxf38Zr.js","assets/BatchTool-legacy-IJmB1DpE.js","assets/ComfyTool-Bmku3by6.css","assets/ComfyTool-DQL3Vi5z.js","assets/ComfyTool-legacy-D3XYQGrc.js","assets/Grid-CJKvQBwT.js","assets/Grid-legacy-DE1COnpR.js","assets/GridTool-C2t0AqaE.css","assets/GridTool-Dg6VIDz4.js","assets/GridTool-legacy-CXe8wKsd.js","assets/ImageCompare-C9wh2_Cs.js","assets/ImageCompare-D_iDIlGB.css","assets/ImageCompare-legacy-BQYIaZ4q.js","assets/ImageEditor-BP7qwnkx.css","assets/ImageEditor-BxyEEJSn.js","assets/ImageEditor-legacy-nsdChLOF.js","assets/ModelInfoModal-BwAk2PWz.js","assets/ModelInfoModal-BzhYYGEZ.css","assets/ModelInfoModal-legacy-D9bxqsGL.js","assets/ModelsPage-8h66xg10.js","assets/ModelsPage-BtC7aop6.css","assets/ModelsPage-legacy-RsmiSs1J.js","assets/PresetsPage-BD2FbSWu.js","assets/PresetsPage-BD59ifhj.css","assets/PresetsPage-legacy-CRiYNfdN.js","assets/ProgressPair-DQcikONy.js","assets/ProgressPair-legacy-pxpteiFv.js","assets/RegionModal-AOl65__C.js","assets/RegionModal-DXtHPc9J.css","assets/RegionModal-legacy-CfMgYxl5.js","assets/Section-D4Wk5xgP.js","assets/Section-legacy-JO2G2tm3.js","assets/SegmentModal-Dm9XPu6J.js","assets/SegmentModal-legacy-UqaWtmVM.js","assets/SegmentModal-tsdFEX1n.css","assets/SegmentedControl-BFAuYaHN.js","assets/SegmentedControl-legacy-BYGLrf1g.js","assets/ServerPage-DoKw6KRw.css","assets/ServerPage-G_uYAIwC.js","assets/ServerPage-legacy-DU3akast.js","assets/SettingsPage-D0uafagK.css","assets/SettingsPage-dTOpXIrM.js","assets/SettingsPage-legacy-nf5X-MPs.js","assets/SettingsTree-CJt49EGz.css","assets/SettingsTree-DmNUClvf.js","assets/SettingsTree-legacy-D4-z3Vnk.js","assets/SimplePage-B80sa0wQ.css","assets/SimplePage-BWDGohNe.js","assets/SimplePage-legacy-C94DlxqQ.js","assets/Stats-B-7-Cp3-.js","assets/Stats-legacy-DZi_xxRQ.js","assets/UtilitiesPage-CC2XuH9c.js","assets/UtilitiesPage-ctRRiOhb.css","assets/UtilitiesPage-legacy-DhOeSsZ0.js","assets/adwaita-Btw1E1Fm.css","assets/adwaita-legacy-BTBQMHWc.js","assets/adwaita-light-DHZNUrns.css","assets/adwaita-light-legacy-B2c7e7ko.js","assets/arrow-left-right-ClqNbtjP.js","assets/arrow-left-right-legacy-C_RCwnSQ.js","assets/autumn-CxwCrfcU.css","assets/autumn-legacy-B-v_ANQs.js","assets/catppuccin-frappe-LaPd0kQJ.css","assets/catppuccin-frappe-legacy-CmBlo1sw.js","assets/catppuccin-latte-Cli-azXZ.css","assets/catppuccin-latte-legacy-PmjU5gFL.js","assets/catppuccin-macchiato-CcywAXA5.css","assets/catppuccin-macchiato-legacy-HOwcKsPW.js","assets/catppuccin-mocha-HkpUYVz-.css","assets/catppuccin-mocha-legacy-C4XrVgxq.js","assets/civitai-De36avUI.js","assets/civitai-legacy-C8vzaO1Q.js","assets/editor.svelte-SkA3GDT7.js","assets/editor.svelte-legacy-Cwu2sVzx.js","assets/gruvbox-dark-B4JFPndM.css","assets/gruvbox-dark-legacy-yhT8FmHh.js","assets/gruvbox-light-WGjO-lel.css","assets/gruvbox-light-legacy-BdmQGDeZ.js","assets/high-contrast-DRr3OSLd.css","assets/high-contrast-legacy-E8XzU9Ns.js","assets/index-BZ7kVM89.css","assets/index-DrIM8jYW.js","assets/index-legacy-yiehWTg-.js","assets/light-Cyy_2RWy.css","assets/light-legacy-CQRR3kO_.js","assets/list-checks-BldKCAZR.js","assets/list-checks-legacy-mNsV8W2A.js","assets/one-dark-DUjndS7S.css","assets/one-dark-legacy-D37BLupw.js","assets/oreui-hwF1WSWl.css","assets/oreui-legacy-CfAtucxW.js","assets/pencil-B_QXrRU7.js","assets/pencil-legacy-CMBevrj2.js","assets/polyfills-legacy-BnbJISKd.js","assets/refresh-cw-DEuGR2rK.js","assets/refresh-cw-legacy-DUmTg9UW.js","assets/rose-pine-CgK_txwe.css","assets/rose-pine-dawn-C7iR_R1x.css","assets/rose-pine-dawn-legacy-CUQzOHzw.js","assets/rose-pine-legacy-D2rpCA-y.js","assets/rose-pine-moon-B7rgaEQ4.css","assets/rose-pine-moon-legacy-BaHCUz_K.js","assets/square-BwcQUJTR.js","assets/square-dashed-ShTT5NDP.js","assets/square-dashed-legacy-DTAlun9N.js","assets/square-legacy-D0-0cMZk.js","assets/text-BibRY1hW.js","assets/text-legacy-Iph0-CzC.js","assets/undo-2-BtZIbWgk.js","assets/undo-2-legacy-BS6fmQzT.js","assets/vapor-CLyhF96a.css","assets/vapor-legacy-Dr4ENx3j.js","assets/vgui2-DzP2kp8p.css","assets/vgui2-legacy-BUZ-yDsQ.js","icon.svg","manifest.webmanifest","pwa-192.png"], BASE = new URL("./", self.location);
self.addEventListener("message", (e) => { if (e.data === "skipWaiting" || e.data?.type === "skipWaiting") self.skipWaiting(); });
self.addEventListener("install", (e) => {
    self.skipWaiting();
    e.waitUntil(caches.open(C).then((c) => c.addAll([BASE.href, ...ASSETS.map((a) => new URL(a, BASE).href)])));
});
self.addEventListener("activate", (e) => e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith("shell-") && k !== C) await caches.delete(k);
    await self.clients.claim();
})()));
self.addEventListener("fetch", (e) => {
    const r = e.request, u = new URL(r.url);
    if (r.method !== "GET" || u.origin !== location.origin) return;
    const path = u.pathname, base = BASE.pathname;
    if (!path.startsWith(base)) return;
    if (r.mode === "navigate") e.respondWith(nav(r));
    else if (path.startsWith(base + "assets/")) e.respondWith(caches.match(r).then((m) => m || fetch(r).then((res) => { if (res.ok) { const c = res.clone(); caches.open(C).then((x) => x.put(r, c)); } return res; })));
    else if (ASSETS.includes(path.slice(base.length))) e.respondWith(swr(e, r));
});
async function nav(r) {
    const index = new URL("index.html", BASE).href;
    const net = fetch(r).then((res) => {
        if (res.ok && res.type === "basic") { const c = res.clone(); caches.open(C).then((x) => { x.put(BASE.href, c.clone()); x.put(index, c); }); }
        return res;
    });
    try { return await Promise.race([net, new Promise((_, no) => setTimeout(no, 4000))]); }
    catch { return (await caches.match(r)) || (await caches.match(BASE.href)) || (await caches.match(index)) || net; }
}
async function swr(e, r) {
    const c = await caches.open(C), m = await c.match(r);
    const net = fetch(r).then((res) => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => m || Response.error());
    if (m) { e.waitUntil(net); return m; }
    return net;
}
