async function loadImageUrlAsBitmapData(i) {
  if (typeof fetch == "function" && typeof createImageBitmap == "function") {
    let e = await fetch(i);
    if (!e.ok) throw new Error(`IOError: HTTP ${e.status}`);
    let t = await createImageBitmap(await e.blob());
    try {
      return drawImageSourceToBitmapData(t, t.width, t.height);
    } finally {
      t.close();
    }
  }
  if (typeof Image < "u" && typeof document < "u") {
    let e = await loadHtmlImage(i);
    return drawImageSourceToBitmapData(e, e.naturalWidth || e.width, e.naturalHeight || e.height);
  }
  return null;
}
__name(loadImageUrlAsBitmapData, "loadBitmapDataFromUrl_");
