const C = "shell-fefc2ebce3df", ASSETS = ["assets/BatchTool-BbyKisoy.js","assets/BatchTool-legacy-Vmd21yIK.js","assets/ComfyTool-Bmku3by6.css","assets/ComfyTool-g-n8HuWJ.js","assets/ComfyTool-legacy-BLNTSJVh.js","assets/Grid-Cvl8_h7l.js","assets/Grid-legacy-Bw8BkFNV.js","assets/GridTool-C2t0AqaE.css","assets/GridTool-aKHO4odd.js","assets/GridTool-legacy-3vFmyeXS.js","assets/ImageCompare-DVFf_XBS.js","assets/ImageCompare-D_iDIlGB.css","assets/ImageCompare-legacy-CmNtGy10.js","assets/ImageEditor-BN6VQU9n.js","assets/ImageEditor-BP7qwnkx.css","assets/ImageEditor-legacy-CgMv8OtK.js","assets/ModelInfoModal-CGRQeDdS.js","assets/ModelInfoModal-CidkeBOw.css","assets/ModelInfoModal-legacy-dWFI3nOZ.js","assets/ModelsPage-BtC7aop6.css","assets/ModelsPage-CW1IS4n8.js","assets/ModelsPage-legacy-C_X8Wr3U.js","assets/PresetsPage-BD59ifhj.css","assets/PresetsPage-DnNhkSaF.js","assets/PresetsPage-legacy-C4OwbkGq.js","assets/ProgressPair-BoIcnq_Y.js","assets/ProgressPair-legacy-DoggQibD.js","assets/RegionModal-DXtHPc9J.css","assets/RegionModal-DjU8u0xZ.js","assets/RegionModal-legacy-Doc8vuL8.js","assets/Section-BknF4jIy.js","assets/Section-legacy-C0WT6FtM.js","assets/SegmentModal-DNqhGf_O.js","assets/SegmentModal-legacy-Ddgm73Oc.js","assets/SegmentModal-tsdFEX1n.css","assets/SegmentedControl-DTB-9Nis.js","assets/SegmentedControl-legacy-DcqpGGsN.js","assets/ServerPage-CSLxq_NM.js","assets/ServerPage-DoKw6KRw.css","assets/ServerPage-legacy-Eg-WXMWN.js","assets/SettingsPage-ClR5wpiG.js","assets/SettingsPage-D0uafagK.css","assets/SettingsPage-legacy-D1f2dFin.js","assets/SettingsTree-CJt49EGz.css","assets/SettingsTree-legacy-xHcEfKTP.js","assets/SettingsTree-y114JY8h.js","assets/SimplePage-B80sa0wQ.css","assets/SimplePage-CO2tKIsN.js","assets/SimplePage-legacy-mEU7BarK.js","assets/Stats-BJna-KIX.js","assets/Stats-legacy-CYMCc7Qm.js","assets/UtilitiesPage-Cnf8aaUi.js","assets/UtilitiesPage-ctRRiOhb.css","assets/UtilitiesPage-legacy-D0haUZcj.js","assets/adwaita-Btw1E1Fm.css","assets/adwaita-legacy-BTBQMHWc.js","assets/adwaita-light-DHZNUrns.css","assets/adwaita-light-legacy-B2c7e7ko.js","assets/arrow-left-right-Drqpatm4.js","assets/arrow-left-right-legacy-1JjlA0Wp.js","assets/autumn-CxwCrfcU.css","assets/autumn-legacy-B-v_ANQs.js","assets/catppuccin-frappe-LaPd0kQJ.css","assets/catppuccin-frappe-legacy-CmBlo1sw.js","assets/catppuccin-latte-Cli-azXZ.css","assets/catppuccin-latte-legacy-PmjU5gFL.js","assets/catppuccin-macchiato-CcywAXA5.css","assets/catppuccin-macchiato-legacy-HOwcKsPW.js","assets/catppuccin-mocha-HkpUYVz-.css","assets/catppuccin-mocha-legacy-C4XrVgxq.js","assets/civitai-DhlGhkxx.js","assets/civitai-legacy-sEWw6iEk.js","assets/editor.svelte-DvRrq_xd.js","assets/editor.svelte-legacy-DHvMzgkl.js","assets/gruvbox-dark-B4JFPndM.css","assets/gruvbox-dark-legacy-yhT8FmHh.js","assets/gruvbox-light-WGjO-lel.css","assets/gruvbox-light-legacy-BdmQGDeZ.js","assets/high-contrast-DRr3OSLd.css","assets/high-contrast-legacy-E8XzU9Ns.js","assets/index-B__Tt96F.js","assets/index-DYHJgoqr.css","assets/index-legacy-bdy-UK5s.js","assets/light-Cyy_2RWy.css","assets/light-legacy-CQRR3kO_.js","assets/list-checks-GQ6h0jUB.js","assets/list-checks-legacy-Z5sLoLCC.js","assets/one-dark-DUjndS7S.css","assets/one-dark-legacy-D37BLupw.js","assets/oreui-hwF1WSWl.css","assets/oreui-legacy-CfAtucxW.js","assets/pencil-BQbR8q35.js","assets/pencil-legacy-CqChhBeJ.js","assets/polyfills-legacy-BnbJISKd.js","assets/refresh-cw-DbC0t8un.js","assets/refresh-cw-legacy-pkCEwiej.js","assets/rose-pine-CgK_txwe.css","assets/rose-pine-dawn-C7iR_R1x.css","assets/rose-pine-dawn-legacy-CUQzOHzw.js","assets/rose-pine-legacy-D2rpCA-y.js","assets/rose-pine-moon-B7rgaEQ4.css","assets/rose-pine-moon-legacy-BaHCUz_K.js","assets/square-D2kO54xr.js","assets/square-dashed-DpdDFixE.js","assets/square-dashed-legacy-CF_SfrVl.js","assets/square-legacy-BpUr861B.js","assets/text-BibRY1hW.js","assets/text-legacy-Iph0-CzC.js","assets/undo-2-BERzm2lb.js","assets/undo-2-legacy-Bj6D3-9b.js","assets/vapor-CLyhF96a.css","assets/vapor-legacy-Dr4ENx3j.js","assets/vgui2-DzP2kp8p.css","assets/vgui2-legacy-BUZ-yDsQ.js","icon.svg","manifest.webmanifest","pwa-192.png"], BASE = new URL("./", self.location);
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
