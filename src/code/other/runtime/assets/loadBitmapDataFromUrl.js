async function loadBitmapDataFromUrl(i) {
  if (typeof fetch == "function" && typeof createImageBitmap == "function") {
    let e = await fetch(i);
    if (!e.ok) throw new Error(`IOError: HTTP ${e.status}`);
    let t = await createImageBitmap(await e.blob());
    try {
      return bitmapDataFromImageSource(t, t.width, t.height);
    } finally {
      t.close();
    }
  }
  if (typeof Image < "u" && typeof document < "u") {
    let e = await loadImageElement(i);
    return bitmapDataFromImageSource(e, e.naturalWidth || e.width, e.naturalHeight || e.height);
  }
  return null;
}
__name(loadBitmapDataFromUrl, "loadBitmapDataFromUrl_");
