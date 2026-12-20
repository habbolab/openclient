async function loadThumbnailBitmapData(url) {
  if (typeof createImageBitmap == "function") {
    let response = await fetch(url);
    if (!response.ok) throw new Error(`Failed to load ${url}: ${response.status}`);
    let imageBitmap = await createImageBitmap(await response.blob());
    try {
      return imageSourceToBitmapData(imageBitmap);
    } finally {
      imageBitmap.close();
    }
  }
  return typeof document > "u" || typeof Image > "u"
    ? null
    : await new Promise((resolve, reject) => {
        let image = new Image();
        image.crossOrigin = "anonymous";
        image.onload = () => resolve(imageSourceToBitmapData(image));
        image.onerror = () => reject(new Error(`Failed to load ${url}`));
        image.src = url;
      });
}
__name(loadThumbnailBitmapData, "loadBitmapDataFromUrl_");
