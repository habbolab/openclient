async function loadBitmapDataFromUrl(i) {
  if (typeof fetch == "function" && typeof createImageBitmap == "function") {
    let e = await fetch(i);
    if (!e.ok) throw new Error(`IOError: HTTP ${e.status}`);
    let imageBitmap = await createImageBitmap(await e.blob());
    try {
      return bitmapDataFromImageSource(imageBitmap, imageBitmap.width, imageBitmap.height);
    } finally {
      imageBitmap.close();
    }
  }
  if (typeof Image < "u" && typeof document < "u") {
    let imageElement = await loadImageElement(i);
    return bitmapDataFromImageSource(
      imageElement,
      imageElement.naturalWidth || imageElement.width,
      imageElement.naturalHeight || imageElement.height,
    );
  }
  return null;
}
__name(loadBitmapDataFromUrl, "loadBitmapDataFromUrl_");
