async function loadImageUrlAsBitmapData(url) {
  if (typeof fetch == "function" && typeof createImageBitmap == "function") {
    let response = await fetch(url);
    if (!response.ok) throw new Error(`IOError: HTTP ${response.status}`);
    let imageBitmap = await createImageBitmap(await response.blob());
    try {
      return drawImageSourceToBitmapData(imageBitmap, imageBitmap.width, imageBitmap.height);
    } finally {
      imageBitmap.close();
    }
  }
  if (typeof Image < "u" && typeof document < "u") {
    let htmlImage = await loadHtmlImage(url);
    return drawImageSourceToBitmapData(
      htmlImage,
      htmlImage.naturalWidth || htmlImage.width,
      htmlImage.naturalHeight || htmlImage.height,
    );
  }
  return null;
}
__name(loadImageUrlAsBitmapData, "loadBitmapDataFromUrl_");
