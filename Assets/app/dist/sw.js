const C = "shell-bb079e9d3972", ASSETS = ["assets/BatchTool-legacy-CaGW-cLh.js","assets/BatchTool-pB7V1fF5.js","assets/ComfyTool-Bmku3by6.css","assets/ComfyTool-fiUH8jB7.js","assets/ComfyTool-legacy-BjfrifoS.js","assets/Grid-legacy-C5HI-Pop.js","assets/Grid-xAXIxxKZ.js","assets/GridTool-C2t0AqaE.css","assets/GridTool-Du1lH-Z7.js","assets/GridTool-legacy-B4-iQrFz.js","assets/ImageCompare-CmJJqAAj.js","assets/ImageCompare-D_iDIlGB.css","assets/ImageCompare-legacy-CuHrkNjJ.js","assets/ImageEditor-BP7qwnkx.css","assets/ImageEditor-Dao_sIRv.js","assets/ImageEditor-legacy-kPWQ5rf3.js","assets/ModelInfoModal-BzhYYGEZ.css","assets/ModelInfoModal-DlAJXNS-.js","assets/ModelInfoModal-legacy-CY0t0xRe.js","assets/ModelsPage-BtC7aop6.css","assets/ModelsPage-CcPUBvBp.js","assets/ModelsPage-legacy-5otJU5-L.js","assets/PresetsPage-BD59ifhj.css","assets/PresetsPage-BIpEVeOS.js","assets/PresetsPage-legacy-C7KBkLah.js","assets/ProgressPair-C8e0Bp2R.js","assets/ProgressPair-legacy-C-9bffgt.js","assets/RegionModal-DXtHPc9J.css","assets/RegionModal-e8noj7f-.js","assets/RegionModal-legacy-C1t9AXZc.js","assets/Section-D2ShVn8h.js","assets/Section-legacy-BboYtKsA.js","assets/SegmentModal-DAqp4UBj.js","assets/SegmentModal-legacy-DENBqvZh.js","assets/SegmentModal-tsdFEX1n.css","assets/SegmentedControl-BiXJNEuJ.js","assets/SegmentedControl-legacy-k9WPsN9q.js","assets/ServerPage-DTA-nncy.js","assets/ServerPage-DoKw6KRw.css","assets/ServerPage-legacy-CYQ5QTyu.js","assets/SettingsPage-AecKUW4S.js","assets/SettingsPage-D0uafagK.css","assets/SettingsPage-legacy-CzDhqf7e.js","assets/SettingsTree-CJt49EGz.css","assets/SettingsTree-FvJPSW82.js","assets/SettingsTree-legacy-0pc8K8Xj.js","assets/SimplePage-B80sa0wQ.css","assets/SimplePage-BU8zajMn.js","assets/SimplePage-legacy-BYO2LmUz.js","assets/Stats-B63Er5B8.js","assets/Stats-legacy-Dv2_3i59.js","assets/UtilitiesPage-DzOYkoEy.js","assets/UtilitiesPage-ctRRiOhb.css","assets/UtilitiesPage-legacy-BYjUw9y5.js","assets/adwaita-Btw1E1Fm.css","assets/adwaita-legacy-BTBQMHWc.js","assets/adwaita-light-DHZNUrns.css","assets/adwaita-light-legacy-B2c7e7ko.js","assets/arrow-left-right-DcqBHS9A.js","assets/arrow-left-right-legacy-6WVlexzp.js","assets/autumn-CxwCrfcU.css","assets/autumn-legacy-B-v_ANQs.js","assets/catppuccin-frappe-LaPd0kQJ.css","assets/catppuccin-frappe-legacy-CmBlo1sw.js","assets/catppuccin-latte-Cli-azXZ.css","assets/catppuccin-latte-legacy-PmjU5gFL.js","assets/catppuccin-macchiato-CcywAXA5.css","assets/catppuccin-macchiato-legacy-HOwcKsPW.js","assets/catppuccin-mocha-HkpUYVz-.css","assets/catppuccin-mocha-legacy-C4XrVgxq.js","assets/civitai-DA_oa5bn.js","assets/civitai-legacy-il3yTwCc.js","assets/editor.svelte-CE-xNOLq.js","assets/editor.svelte-legacy-DcNxn9Z7.js","assets/gruvbox-dark-B4JFPndM.css","assets/gruvbox-dark-legacy-yhT8FmHh.js","assets/gruvbox-light-WGjO-lel.css","assets/gruvbox-light-legacy-BdmQGDeZ.js","assets/high-contrast-DRr3OSLd.css","assets/high-contrast-legacy-E8XzU9Ns.js","assets/index-BM50At1c.css","assets/index-DbAJGUUl.js","assets/index-legacy-mLzD6DkF.js","assets/light-Cyy_2RWy.css","assets/light-legacy-CQRR3kO_.js","assets/list-checks-legacy-CXCAJKMc.js","assets/list-checks-uOab7Hul.js","assets/one-dark-DUjndS7S.css","assets/one-dark-legacy-D37BLupw.js","assets/oreui-hwF1WSWl.css","assets/oreui-legacy-CfAtucxW.js","assets/pencil-DLUiOwO5.js","assets/pencil-legacy-iw5RirTY.js","assets/polyfills-legacy-BnbJISKd.js","assets/refresh-cw-4o6fb4kW.js","assets/refresh-cw-legacy-B0_tZ22_.js","assets/rose-pine-CgK_txwe.css","assets/rose-pine-dawn-C7iR_R1x.css","assets/rose-pine-dawn-legacy-CUQzOHzw.js","assets/rose-pine-legacy-D2rpCA-y.js","assets/rose-pine-moon-B7rgaEQ4.css","assets/rose-pine-moon-legacy-BaHCUz_K.js","assets/square-CXcufbsc.js","assets/square-dashed-D_jqWb2L.js","assets/square-dashed-legacy-Dnd2060z.js","assets/square-legacy-Do7i3u3y.js","assets/text-BibRY1hW.js","assets/text-legacy-Iph0-CzC.js","assets/undo-2-BAui8N4Q.js","assets/undo-2-legacy-DEQpsMca.js","assets/vapor-CLyhF96a.css","assets/vapor-legacy-Dr4ENx3j.js","assets/vgui2-DzP2kp8p.css","assets/vgui2-legacy-BUZ-yDsQ.js","icon.svg","manifest.webmanifest","pwa-192.png"], BASE = new URL("./", self.location);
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
