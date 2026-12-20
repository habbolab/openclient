async function loadThumbnailBitmapData(i) {
  if (typeof createImageBitmap == "function") {
    let e = await fetch(i);
    if (!e.ok) throw new Error(`Failed to load ${i}: ${e.status}`);
    let imageBitmap = await createImageBitmap(await e.blob());
    try {
      return imageSourceToBitmapData(imageBitmap);
    } finally {
      imageBitmap.close();
    }
  }
  return typeof document > "u" || typeof Image > "u"
    ? null
    : await new Promise((e, t) => {
        let image = new Image();
        image.crossOrigin = "anonymous";
        image.onload = () => e(imageSourceToBitmapData(image));
        image.onerror = () => t(new Error(`Failed to load ${i}`));
        image.src = i;
      });
}
__name(loadThumbnailBitmapData, "loadBitmapDataFromUrl_");
