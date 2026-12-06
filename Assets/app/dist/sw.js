const C = "shell-37a8470f740d", ASSETS = ["assets/BatchTool--I_Da6QO.js","assets/BatchTool-legacy-yNqLkSY6.js","assets/ComfyTool-BNDs8jff.js","assets/ComfyTool-Bmku3by6.css","assets/ComfyTool-legacy-FuYyq56t.js","assets/Grid-AoSdEh-c.js","assets/Grid-legacy-Clr34_EY.js","assets/GridTool-BxjwbLGE.js","assets/GridTool-C2t0AqaE.css","assets/GridTool-legacy-6XBfYv6c.js","assets/ImageCompare-B9Q-4kMq.js","assets/ImageCompare-D_iDIlGB.css","assets/ImageCompare-legacy-CLxtv3ZW.js","assets/ImageEditor-BP7qwnkx.css","assets/ImageEditor-Bi0e23YF.js","assets/ImageEditor-legacy-Culpds6b.js","assets/ModelInfoModal-BvrX9GT-.js","assets/ModelInfoModal-BzhYYGEZ.css","assets/ModelInfoModal-legacy-CBbV2yV2.js","assets/ModelsPage-Bt9VTWWN.js","assets/ModelsPage-BtC7aop6.css","assets/ModelsPage-legacy-BQb7AAWK.js","assets/PresetsPage-BD59ifhj.css","assets/PresetsPage-BpP2P5SN.js","assets/PresetsPage-legacy-HneLT9Lm.js","assets/ProgressPair-BuudFII4.js","assets/ProgressPair-legacy-D4Tp9nLK.js","assets/RegionModal-BVhONi7U.js","assets/RegionModal-DXtHPc9J.css","assets/RegionModal-legacy-BT0-D4x5.js","assets/Section-By-1w0d_.js","assets/Section-legacy-CraCFqKO.js","assets/SegmentModal-CAWHW-OK.js","assets/SegmentModal-legacy-BNFpmlMq.js","assets/SegmentModal-tsdFEX1n.css","assets/SegmentedControl-CwPmzI35.js","assets/SegmentedControl-legacy-BQgwrWo5.js","assets/ServerPage-CUiOeoJz.js","assets/ServerPage-DoKw6KRw.css","assets/ServerPage-legacy-n15sfoLj.js","assets/SettingsPage-D0uafagK.css","assets/SettingsPage-Dm1bMaLJ.js","assets/SettingsPage-legacy-DhPrpwoW.js","assets/SettingsTree-CJt49EGz.css","assets/SettingsTree-DWtcMihn.js","assets/SettingsTree-legacy-DgjYz5w2.js","assets/SimplePage-B80sa0wQ.css","assets/SimplePage-BzxdQu5T.js","assets/SimplePage-legacy-1EMAHnd2.js","assets/Stats-Dfqvl7C7.js","assets/Stats-legacy-LoZ5s_Kf.js","assets/UtilitiesPage-B66elZHR.js","assets/UtilitiesPage-ctRRiOhb.css","assets/UtilitiesPage-legacy-CV19o69z.js","assets/adwaita-Btw1E1Fm.css","assets/adwaita-legacy-BTBQMHWc.js","assets/adwaita-light-DHZNUrns.css","assets/adwaita-light-legacy-B2c7e7ko.js","assets/arrow-left-right-Beu-76QK.js","assets/arrow-left-right-legacy-KnMBDYEZ.js","assets/autumn-CxwCrfcU.css","assets/autumn-legacy-B-v_ANQs.js","assets/catppuccin-frappe-LaPd0kQJ.css","assets/catppuccin-frappe-legacy-CmBlo1sw.js","assets/catppuccin-latte-Cli-azXZ.css","assets/catppuccin-latte-legacy-PmjU5gFL.js","assets/catppuccin-macchiato-CcywAXA5.css","assets/catppuccin-macchiato-legacy-HOwcKsPW.js","assets/catppuccin-mocha-HkpUYVz-.css","assets/catppuccin-mocha-legacy-C4XrVgxq.js","assets/civitai-NLRi4Ua1.js","assets/civitai-legacy-DPYAVUeL.js","assets/editor.svelte-DF3vxymK.js","assets/editor.svelte-legacy-DXfCypkM.js","assets/gruvbox-dark-B4JFPndM.css","assets/gruvbox-dark-legacy-yhT8FmHh.js","assets/gruvbox-light-WGjO-lel.css","assets/gruvbox-light-legacy-BdmQGDeZ.js","assets/high-contrast-DRr3OSLd.css","assets/high-contrast-legacy-E8XzU9Ns.js","assets/index-CVdRqZUy.js","assets/index-DDeUZSD9.css","assets/index-legacy-BRzbSEGW.js","assets/light-Cyy_2RWy.css","assets/light-legacy-CQRR3kO_.js","assets/list-checks-QtfqvwF4.js","assets/list-checks-legacy-DEo25hUV.js","assets/one-dark-DUjndS7S.css","assets/one-dark-legacy-D37BLupw.js","assets/oreui-hwF1WSWl.css","assets/oreui-legacy-CfAtucxW.js","assets/pencil-CyKvl62t.js","assets/pencil-legacy-CtGebB7w.js","assets/polyfills-legacy-BnbJISKd.js","assets/refresh-cw-legacy-DUv9fctr.js","assets/refresh-cw-vm8_XlfL.js","assets/rose-pine-CgK_txwe.css","assets/rose-pine-dawn-C7iR_R1x.css","assets/rose-pine-dawn-legacy-CUQzOHzw.js","assets/rose-pine-legacy-D2rpCA-y.js","assets/rose-pine-moon-B7rgaEQ4.css","assets/rose-pine-moon-legacy-BaHCUz_K.js","assets/square-DsNzSX4H.js","assets/square-dashed-BIlxUViw.js","assets/square-dashed-legacy-BTooZeG8.js","assets/square-legacy-B1JTr-Eo.js","assets/text-BibRY1hW.js","assets/text-legacy-Iph0-CzC.js","assets/undo-2-9zI99ZZu.js","assets/undo-2-legacy-BmVFcLiD.js","assets/vapor-CLyhF96a.css","assets/vapor-legacy-Dr4ENx3j.js","assets/vgui2-DzP2kp8p.css","assets/vgui2-legacy-BUZ-yDsQ.js","icon.svg","manifest.webmanifest","pwa-192.png"], BASE = new URL("./", self.location);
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
