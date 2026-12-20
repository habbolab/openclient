async function loadBitmapDataFromUrl(url) {
  if (typeof fetch == "function" && typeof createImageBitmap == "function") {
    let response = await fetch(url);
    if (!response.ok) throw new Error(`IOError: HTTP ${response.status}`);
    let imageBitmap = await createImageBitmap(await response.blob());
    try {
      return bitmapDataFromImageSource(imageBitmap, imageBitmap.width, imageBitmap.height);
    } finally {
      imageBitmap.close();
    }
  }
  if (typeof Image < "u" && typeof document < "u") {
    let imageElement = await loadImageElement(url);
    return bitmapDataFromImageSource(
      imageElement,
      imageElement.naturalWidth || imageElement.width,
      imageElement.naturalHeight || imageElement.height,
    );
  }
  return null;
}
__name(loadBitmapDataFromUrl, "loadBitmapDataFromUrl_");
