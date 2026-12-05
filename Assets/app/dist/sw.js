const C = "shell-2593572d1559", ASSETS = ["assets/BatchTool-fiCwEdYP.js","assets/BatchTool-legacy-DXvdFx7y.js","assets/ComfyTool-Bmku3by6.css","assets/ComfyTool-DePdEx24.js","assets/ComfyTool-legacy-BogKlpuP.js","assets/Grid-3b0mzn-2.js","assets/Grid-legacy-DGizpDRV.js","assets/GridTool-C2t0AqaE.css","assets/GridTool-CGgyCJYv.js","assets/GridTool-legacy-BJl81fZc.js","assets/ImageCompare-CHvrWqsE.js","assets/ImageCompare-D_iDIlGB.css","assets/ImageCompare-legacy-C7-x9sSU.js","assets/ImageEditor-BP7qwnkx.css","assets/ImageEditor-PsxjwMA5.js","assets/ImageEditor-legacy-XeoH99Yb.js","assets/ModelInfoModal-BdysOXV0.js","assets/ModelInfoModal-BzhYYGEZ.css","assets/ModelInfoModal-legacy-DbJVY7Ro.js","assets/ModelsPage-BtC7aop6.css","assets/ModelsPage-bb01Z7WD.js","assets/ModelsPage-legacy-DbnjN46f.js","assets/PresetsPage-CBGrMD01.css","assets/PresetsPage-CS8sIV2s.js","assets/PresetsPage-legacy-DGcjeVdf.js","assets/ProgressPair-CfFEzzrK.js","assets/ProgressPair-legacy-BZLIDA9j.js","assets/RegionModal-BB1SR0YU.js","assets/RegionModal-DXtHPc9J.css","assets/RegionModal-legacy-BweHIo62.js","assets/Section-DIN5ToMC.js","assets/Section-legacy-QhobBOX-.js","assets/SegmentModal-CubtDCXD.js","assets/SegmentModal-legacy-B447i5dp.js","assets/SegmentModal-tsdFEX1n.css","assets/SegmentedControl-COj5H-uK.js","assets/SegmentedControl-legacy-DAhGldvP.js","assets/ServerPage-7BFZbaSe.js","assets/ServerPage-DoKw6KRw.css","assets/ServerPage-legacy-BTbV6RhQ.js","assets/SettingsPage-CmCDnqAR.css","assets/SettingsPage-DZV5TQkE.js","assets/SettingsPage-legacy-COIzfNXE.js","assets/SettingsTree-BMGgJtxN.js","assets/SettingsTree-CJt49EGz.css","assets/SettingsTree-legacy-z1I-DT8Q.js","assets/SimplePage-B80sa0wQ.css","assets/SimplePage-DTKogLcI.js","assets/SimplePage-legacy-w17XEokf.js","assets/Stats-legacy-Cj35R7jC.js","assets/Stats-nQz6nCKJ.js","assets/UtilitiesPage-UD8U_i3S.js","assets/UtilitiesPage-ctRRiOhb.css","assets/UtilitiesPage-legacy-BHBdn6ON.js","assets/adwaita-Btw1E1Fm.css","assets/adwaita-legacy-BTBQMHWc.js","assets/adwaita-light-DHZNUrns.css","assets/adwaita-light-legacy-B2c7e7ko.js","assets/arrow-left-right-BQEdJX6Z.js","assets/arrow-left-right-legacy-DEndV2_H.js","assets/autumn-CxwCrfcU.css","assets/autumn-legacy-B-v_ANQs.js","assets/catppuccin-frappe-LaPd0kQJ.css","assets/catppuccin-frappe-legacy-CmBlo1sw.js","assets/catppuccin-latte-Cli-azXZ.css","assets/catppuccin-latte-legacy-PmjU5gFL.js","assets/catppuccin-macchiato-CcywAXA5.css","assets/catppuccin-macchiato-legacy-HOwcKsPW.js","assets/catppuccin-mocha-HkpUYVz-.css","assets/catppuccin-mocha-legacy-C4XrVgxq.js","assets/civitai-BmJouQQz.js","assets/civitai-legacy-DPf2hYIt.js","assets/editor.svelte-CMrfOiL6.js","assets/editor.svelte-legacy-CWP5lTD7.js","assets/gruvbox-dark-B4JFPndM.css","assets/gruvbox-dark-legacy-yhT8FmHh.js","assets/gruvbox-light-WGjO-lel.css","assets/gruvbox-light-legacy-BdmQGDeZ.js","assets/high-contrast-DRr3OSLd.css","assets/high-contrast-legacy-E8XzU9Ns.js","assets/index-QMciOWH7.js","assets/index-bAS47Ar5.css","assets/index-legacy-D_Wr3V4c.js","assets/light-Cyy_2RWy.css","assets/light-legacy-CQRR3kO_.js","assets/list-checks-BOLyhJSq.js","assets/list-checks-legacy-DYf0HivM.js","assets/one-dark-DUjndS7S.css","assets/one-dark-legacy-D37BLupw.js","assets/oreui-DpuIDi5m.css","assets/oreui-legacy-DtS4IJFM.js","assets/pencil-CE_c4XUM.js","assets/pencil-legacy-DT0Djuqf.js","assets/polyfills-legacy-BnbJISKd.js","assets/refresh-cw-B_4t1pDn.js","assets/refresh-cw-legacy-DzQ97gq1.js","assets/rose-pine-CgK_txwe.css","assets/rose-pine-dawn-C7iR_R1x.css","assets/rose-pine-dawn-legacy-CUQzOHzw.js","assets/rose-pine-legacy-D2rpCA-y.js","assets/rose-pine-moon-B7rgaEQ4.css","assets/rose-pine-moon-legacy-BaHCUz_K.js","assets/square-DS1g45cV.js","assets/square-dashed-legacy-BV-hrVAj.js","assets/square-dashed-r4MTlxbU.js","assets/square-legacy-DnqzrzYM.js","assets/text-BibRY1hW.js","assets/text-legacy-Iph0-CzC.js","assets/undo-2-CPfKWhxi.js","assets/undo-2-legacy-2wkcnD9E.js","assets/vapor-CLyhF96a.css","assets/vapor-legacy-Dr4ENx3j.js","assets/vgui2-ZZoTd9ef.css","assets/vgui2-legacy-XHd-RJ_F.js","icon.svg","manifest.webmanifest","pwa-192.png"], BASE = new URL("./", self.location);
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
