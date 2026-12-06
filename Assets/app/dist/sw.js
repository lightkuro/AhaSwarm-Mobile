const C = "shell-30e1e00a7ee9", ASSETS = ["assets/BatchTool-C-tsjLe7.js","assets/BatchTool-legacy-DlGdXV30.js","assets/ComfyTool-BJkaYVg1.js","assets/ComfyTool-Bmku3by6.css","assets/ComfyTool-legacy-CNLgPFlC.js","assets/Grid-Dj8JArwc.js","assets/Grid-legacy-CuRLal0k.js","assets/GridTool-C2t0AqaE.css","assets/GridTool-DC81GbvS.js","assets/GridTool-legacy-F13EIvbU.js","assets/ImageCompare-Chdglp8n.js","assets/ImageCompare-D_iDIlGB.css","assets/ImageCompare-legacy-DIb8N2hn.js","assets/ImageEditor-B5gT02zV.js","assets/ImageEditor-BP7qwnkx.css","assets/ImageEditor-legacy-CFNiXeM-.js","assets/ModelInfoModal-BzhYYGEZ.css","assets/ModelInfoModal-YBSmFq7a.js","assets/ModelInfoModal-legacy-D845upqv.js","assets/ModelsPage-BtC7aop6.css","assets/ModelsPage-DYMXq7qS.js","assets/ModelsPage-legacy-Bh6jmzMO.js","assets/PresetsPage-BD59ifhj.css","assets/PresetsPage-CEQQQA4J.js","assets/PresetsPage-legacy-i_lG7Ptw.js","assets/ProgressPair-C5TmUf1X.js","assets/ProgressPair-legacy-CYH1gQvF.js","assets/RegionModal-CE0vgyCr.js","assets/RegionModal-DXtHPc9J.css","assets/RegionModal-legacy-D1QtArLq.js","assets/Section-Be5lVw9N.js","assets/Section-legacy-BVskQvVg.js","assets/SegmentModal-BSQYCHct.js","assets/SegmentModal-legacy-aWk8zUBh.js","assets/SegmentModal-tsdFEX1n.css","assets/SegmentedControl-B3ALRIIA.js","assets/SegmentedControl-legacy-C7_mI5FD.js","assets/ServerPage-BA322hzS.js","assets/ServerPage-DoKw6KRw.css","assets/ServerPage-legacy-DQsA5nzd.js","assets/SettingsPage-CG2N5PKn.js","assets/SettingsPage-D0uafagK.css","assets/SettingsPage-legacy-XpDwaUid.js","assets/SettingsTree-CJt49EGz.css","assets/SettingsTree-X3Db-Ba-.js","assets/SettingsTree-legacy-CVAhrNJu.js","assets/SimplePage-B80sa0wQ.css","assets/SimplePage-C3cdlcfU.js","assets/SimplePage-legacy-CQnu2u8r.js","assets/Stats-BVNwR1NI.js","assets/Stats-legacy-Dr8yfbJe.js","assets/UtilitiesPage-DK4DF0x-.js","assets/UtilitiesPage-ctRRiOhb.css","assets/UtilitiesPage-legacy-CAZ06JWb.js","assets/adwaita-Btw1E1Fm.css","assets/adwaita-legacy-BTBQMHWc.js","assets/adwaita-light-DHZNUrns.css","assets/adwaita-light-legacy-B2c7e7ko.js","assets/arrow-left-right-DBbzMNrd.js","assets/arrow-left-right-legacy-Ci8UZoCa.js","assets/autumn-CxwCrfcU.css","assets/autumn-legacy-B-v_ANQs.js","assets/catppuccin-frappe-LaPd0kQJ.css","assets/catppuccin-frappe-legacy-CmBlo1sw.js","assets/catppuccin-latte-Cli-azXZ.css","assets/catppuccin-latte-legacy-PmjU5gFL.js","assets/catppuccin-macchiato-CcywAXA5.css","assets/catppuccin-macchiato-legacy-HOwcKsPW.js","assets/catppuccin-mocha-HkpUYVz-.css","assets/catppuccin-mocha-legacy-C4XrVgxq.js","assets/civitai-CdscppYs.js","assets/civitai-legacy-BjNKQkMF.js","assets/editor.svelte-BFfDwSPy.js","assets/editor.svelte-legacy-CMQ6b64g.js","assets/gruvbox-dark-B4JFPndM.css","assets/gruvbox-dark-legacy-yhT8FmHh.js","assets/gruvbox-light-WGjO-lel.css","assets/gruvbox-light-legacy-BdmQGDeZ.js","assets/high-contrast-DRr3OSLd.css","assets/high-contrast-legacy-E8XzU9Ns.js","assets/index-Bv8ptfAv.css","assets/index-Ccp41neD.js","assets/index-legacy-gRXt-vg9.js","assets/light-Cyy_2RWy.css","assets/light-legacy-CQRR3kO_.js","assets/list-checks-1WKk1j4g.js","assets/list-checks-legacy-Dr0oKwBi.js","assets/one-dark-DUjndS7S.css","assets/one-dark-legacy-D37BLupw.js","assets/oreui-hwF1WSWl.css","assets/oreui-legacy-CfAtucxW.js","assets/pencil-DV-ObvQF.js","assets/pencil-legacy-BTIiqN3B.js","assets/polyfills-legacy-BnbJISKd.js","assets/refresh-cw-B_yr-yLW.js","assets/refresh-cw-legacy-KkdfdW5r.js","assets/rose-pine-CgK_txwe.css","assets/rose-pine-dawn-C7iR_R1x.css","assets/rose-pine-dawn-legacy-CUQzOHzw.js","assets/rose-pine-legacy-D2rpCA-y.js","assets/rose-pine-moon-B7rgaEQ4.css","assets/rose-pine-moon-legacy-BaHCUz_K.js","assets/square-B_3f4y3W.js","assets/square-dashed-BcKWvLfe.js","assets/square-dashed-legacy-Cs-Fe7RZ.js","assets/square-legacy-G98w6i4m.js","assets/text-BibRY1hW.js","assets/text-legacy-Iph0-CzC.js","assets/undo-2-Deq8pSpU.js","assets/undo-2-legacy-DAhQEjOr.js","assets/vapor-CLyhF96a.css","assets/vapor-legacy-Dr4ENx3j.js","assets/vgui2-DzP2kp8p.css","assets/vgui2-legacy-BUZ-yDsQ.js","icon.svg","manifest.webmanifest","pwa-192.png"], BASE = new URL("./", self.location);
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
