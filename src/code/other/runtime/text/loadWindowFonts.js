async function loadWindowFonts() {
  let windowManagerComLibrary = await loadWindowManagerComLibrary();
  let documentFontSet = getDocumentFontSet();
  await Promise.all(
    windowFontFaceEntries.map(async (fontEntry) => {
      let fontBytes = getWindowManagerComAssetBytes(windowManagerComLibrary, fontEntry.assetName).toUint8Array();
      let buffer = Uint8Array.from(fontBytes).buffer;
      registerFontBytes(fontEntry.family, fontEntry.weight ?? "400", fontEntry.style ?? "normal", buffer);
      if (fontEntry.assetName !== "ubuntuMedium") {
        let nativeFontBytes = getWindowManagerComAssetBytes(
          windowManagerComLibrary,
          `${fontEntry.assetName}_air51`,
        ).toUint8Array();
        registerNativeFont(
          fontEntry.family,
          fontEntry.weight ?? "400",
          fontEntry.style ?? "normal",
          JSON.parse(new TextDecoder().decode(nativeFontBytes)),
        );
      }
      if (typeof FontFace > "u") return;
      let fontFace = new FontFace(fontEntry.family, buffer, {
        ...(fontEntry.weight != null ? { weight: fontEntry.weight } : {}),
        ...(fontEntry.style != null ? { style: fontEntry.style } : {}),
      });
      await fontFace.load();
      documentFontSet?.add(fontFace);
      loadedFontFacesByKey.set(fontFaceKeyOfEntry(fontEntry), fontFace);
    }),
  );
}
__name(loadWindowFonts, "loadWindowFonts");
