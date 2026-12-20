function loadImageElement(url) {
  return new Promise((resolve, reject) => {
    let image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("IOError: Image load failed"));
    image.src = url;
  });
}
__name(loadImageElement, "loadImageElement_");
function bitmapDataFromImageSource(imageSource, width, height) {
  let pixelWidth = Math.max(1, Math.ceil(width));
  let pixelHeight = Math.max(1, Math.ceil(height));
  let canvas =
    typeof OffscreenCanvas < "u" ? new OffscreenCanvas(pixelWidth, pixelHeight) : document.createElement("canvas");
  canvas.width = pixelWidth;
  canvas.height = pixelHeight;
  let context = canvas.getContext("2d", { willReadFrequently: true });
  if (context == null) throw new Error("IOError: Missing 2D context");
  context.drawImage(imageSource, 0, 0, pixelWidth, pixelHeight);
  let imageData = context.getImageData(0, 0, pixelWidth, pixelHeight);
  return BitmapData.fromRgbaBytes(pixelWidth, pixelHeight, imageData.data);
}
__name(bitmapDataFromImageSource, "bitmapDataFromImageSource");
