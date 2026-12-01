async function loadThumbnailBitmapData(i) {
  if (typeof createImageBitmap == "function") {
    let e = await fetch(i);
    if (!e.ok) throw new Error(`Failed to load ${i}: ${e.status}`);
    let t = await createImageBitmap(await e.blob());
    try {
      return imageSourceToBitmapData(t);
    } finally {
      t.close();
    }
  }
  return typeof document > "u" || typeof Image > "u"
    ? null
    : await new Promise((e, t) => {
        let r = new Image();
        r.crossOrigin = "anonymous";
        r.onload = () => e(imageSourceToBitmapData(r));
        r.onerror = () => t(new Error(`Failed to load ${i}`));
        r.src = i;
      });
}
__name(loadThumbnailBitmapData, "loadBitmapDataFromUrl_");
