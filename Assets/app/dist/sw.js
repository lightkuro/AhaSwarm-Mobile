const C = "shell-437a16402223", ASSETS = ["assets/BatchTool-BJqNJLDz.js","assets/BatchTool-legacy-Oo8nbJDy.js","assets/ComfyTool-Bmku3by6.css","assets/ComfyTool-Ikq29b6a.js","assets/ComfyTool-legacy-CIvs7pw5.js","assets/Grid-KVoy_PTS.js","assets/Grid-legacy-2jH6DSpI.js","assets/GridTool-C2t0AqaE.css","assets/GridTool-CSODLCP_.js","assets/GridTool-legacy-B8Mlj9wY.js","assets/ImageCompare-B1iWGvXg.js","assets/ImageCompare-D_iDIlGB.css","assets/ImageCompare-legacy-IWxZ7TN2.js","assets/ImageEditor-BP7qwnkx.css","assets/ImageEditor-DDiMUaOK.js","assets/ImageEditor-legacy-CHZfGGeu.js","assets/ModelInfoModal-BzhYYGEZ.css","assets/ModelInfoModal-CYoLZiVS.js","assets/ModelInfoModal-legacy-BPklKU9z.js","assets/ModelsPage-B5kGyxGb.js","assets/ModelsPage-BtC7aop6.css","assets/ModelsPage-legacy-zEK97vov.js","assets/PresetsPage-B8-Kqkrv.js","assets/PresetsPage-CBGrMD01.css","assets/PresetsPage-legacy-8pVmWrl4.js","assets/ProgressPair-Dp-MNbBa.js","assets/ProgressPair-legacy-CagXv5H_.js","assets/RegionModal-Bmb9NGEs.js","assets/RegionModal-DXtHPc9J.css","assets/RegionModal-legacy-DR8_Mpq-.js","assets/Section-McjbgEqW.js","assets/Section-legacy-DHC2Zy0m.js","assets/SegmentModal-BTmzakv_.js","assets/SegmentModal-legacy-CYo3dkFT.js","assets/SegmentModal-tsdFEX1n.css","assets/SegmentedControl-BmACERi7.js","assets/SegmentedControl-legacy-D3NQIIlZ.js","assets/ServerPage-CWbe82sU.js","assets/ServerPage-DoKw6KRw.css","assets/ServerPage-legacy-Cmdpznfq.js","assets/SettingsPage-CmCDnqAR.css","assets/SettingsPage-d01is17Z.js","assets/SettingsPage-legacy-D-dZXPr6.js","assets/SettingsTree-Bv0Y5pHB.js","assets/SettingsTree-CJt49EGz.css","assets/SettingsTree-legacy-CErld2wF.js","assets/SimplePage-B80sa0wQ.css","assets/SimplePage-DnqhcIlm.js","assets/SimplePage-legacy-DmzaYiI6.js","assets/Stats-BcVaWRNa.js","assets/Stats-legacy-DPKg5oMR.js","assets/UtilitiesPage-B_hsMv9B.js","assets/UtilitiesPage-ctRRiOhb.css","assets/UtilitiesPage-legacy-FBduyYAa.js","assets/adwaita-Btw1E1Fm.css","assets/adwaita-legacy-BTBQMHWc.js","assets/adwaita-light-DHZNUrns.css","assets/adwaita-light-legacy-B2c7e7ko.js","assets/arrow-left-right-BYMCkUYk.js","assets/arrow-left-right-legacy-D0QWpZ99.js","assets/autumn-CxwCrfcU.css","assets/autumn-legacy-B-v_ANQs.js","assets/catppuccin-frappe-LaPd0kQJ.css","assets/catppuccin-frappe-legacy-CmBlo1sw.js","assets/catppuccin-latte-Cli-azXZ.css","assets/catppuccin-latte-legacy-PmjU5gFL.js","assets/catppuccin-macchiato-CcywAXA5.css","assets/catppuccin-macchiato-legacy-HOwcKsPW.js","assets/catppuccin-mocha-HkpUYVz-.css","assets/catppuccin-mocha-legacy-C4XrVgxq.js","assets/civitai-Dl9jv4jF.js","assets/civitai-legacy-Bi8Hm_zb.js","assets/editor.svelte-C5qI7qey.js","assets/editor.svelte-legacy-Bur3Qucp.js","assets/gruvbox-dark-B4JFPndM.css","assets/gruvbox-dark-legacy-yhT8FmHh.js","assets/gruvbox-light-WGjO-lel.css","assets/gruvbox-light-legacy-BdmQGDeZ.js","assets/high-contrast-DRr3OSLd.css","assets/high-contrast-legacy-E8XzU9Ns.js","assets/index-ClmR63m8.css","assets/index-DR4tRjOj.js","assets/index-legacy-BfUZf5rE.js","assets/light-Cyy_2RWy.css","assets/light-legacy-CQRR3kO_.js","assets/list-checks-DSmw63h8.js","assets/list-checks-legacy-VfdXMfkW.js","assets/one-dark-DUjndS7S.css","assets/one-dark-legacy-D37BLupw.js","assets/oreui-DpuIDi5m.css","assets/oreui-legacy-DtS4IJFM.js","assets/pencil-J0n7-znt.js","assets/pencil-legacy-C_H6noi4.js","assets/polyfills-legacy-BnbJISKd.js","assets/refresh-cw-BfvN9i2G.js","assets/refresh-cw-legacy-vB5dqufs.js","assets/rose-pine-CgK_txwe.css","assets/rose-pine-dawn-C7iR_R1x.css","assets/rose-pine-dawn-legacy-CUQzOHzw.js","assets/rose-pine-legacy-D2rpCA-y.js","assets/rose-pine-moon-B7rgaEQ4.css","assets/rose-pine-moon-legacy-BaHCUz_K.js","assets/square-B7U2s5jA.js","assets/square-dashed-D9TGFQrP.js","assets/square-dashed-legacy-BwPmIGoD.js","assets/square-legacy-NDtigqVz.js","assets/text-BibRY1hW.js","assets/text-legacy-Iph0-CzC.js","assets/undo-2-847-M5fn.js","assets/undo-2-legacy-t4vGcNdn.js","assets/vapor-CLyhF96a.css","assets/vapor-legacy-Dr4ENx3j.js","assets/vgui2-ZZoTd9ef.css","assets/vgui2-legacy-XHd-RJ_F.js","icon.svg","manifest.webmanifest","pwa-192.png"], BASE = new URL("./", self.location);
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
