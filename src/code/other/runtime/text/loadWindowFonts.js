async function loadWindowFonts() {
  let windowManagerComLibrary = await loadWindowManagerComLibrary();
  let documentFontSet = getDocumentFontSet();
  await Promise.all(
    windowFontFaceEntries.map(async (t) => {
      let r = getWindowManagerComAssetBytes(windowManagerComLibrary, t.assetName).toUint8Array();
      let buffer = Uint8Array.from(r).buffer;
      registerFontBytes(t.family, t.weight ?? "400", t.style ?? "normal", buffer);
      if (t.assetName !== "ubuntuMedium") {
        let o = getWindowManagerComAssetBytes(windowManagerComLibrary, `${t.assetName}_air51`).toUint8Array();
        registerNativeFont(t.family, t.weight ?? "400", t.style ?? "normal", JSON.parse(new TextDecoder().decode(o)));
      }
      if (typeof FontFace > "u") return;
      let fontFace = new FontFace(t.family, buffer, {
        ...(t.weight != null ? { weight: t.weight } : {}),
        ...(t.style != null ? { style: t.style } : {}),
      });
      await fontFace.load();
      documentFontSet?.add(fontFace);
      loadedFontFacesByKey.set(fontFaceKeyOfEntry(t), fontFace);
    }),
  );
}
__name(loadWindowFonts, "loadWindowFonts");
