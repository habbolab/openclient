async function loadWindowFonts() {
  let i = await loadWindowManagerComLibrary();
  let e = getDocumentFontSet();
  await Promise.all(
    windowFontFaceEntries.map(async (t) => {
      let r = getWindowManagerComAssetBytes(i, t.assetName).toUint8Array();
      let a = Uint8Array.from(r).buffer;
      registerFontBytes(t.family, t.weight ?? "400", t.style ?? "normal", a);
      if (t.assetName !== "ubuntuMedium") {
        let o = getWindowManagerComAssetBytes(i, `${t.assetName}_air51`).toUint8Array();
        registerNativeFont(t.family, t.weight ?? "400", t.style ?? "normal", JSON.parse(new TextDecoder().decode(o)));
      }
      if (typeof FontFace > "u") return;
      let s = new FontFace(t.family, a, {
        ...(t.weight != null ? { weight: t.weight } : {}),
        ...(t.style != null ? { style: t.style } : {}),
      });
      await s.load();
      e?.add(s);
      loadedFontFacesByKey.set(fontFaceKeyOfEntry(t), s);
    }),
  );
}
__name(loadWindowFonts, "loadWindowFonts");
