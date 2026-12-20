async function loadImageUrlAsBitmapData(i) {
  if (typeof fetch == "function" && typeof createImageBitmap == "function") {
    let e = await fetch(i);
    if (!e.ok) throw new Error(`IOError: HTTP ${e.status}`);
    let imageBitmap = await createImageBitmap(await e.blob());
    try {
      return drawImageSourceToBitmapData(imageBitmap, imageBitmap.width, imageBitmap.height);
    } finally {
      imageBitmap.close();
    }
  }
  if (typeof Image < "u" && typeof document < "u") {
    let htmlImage = await loadHtmlImage(i);
    return drawImageSourceToBitmapData(
      htmlImage,
      htmlImage.naturalWidth || htmlImage.width,
      htmlImage.naturalHeight || htmlImage.height,
    );
  }
  return null;
}
__name(loadImageUrlAsBitmapData, "loadBitmapDataFromUrl_");
