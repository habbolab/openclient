function isCanvasContext2D(context) {
  return context != null && "getImageData" in context && "drawImage" in context && "clearRect" in context;
}
__name(isCanvasContext2D, "isCanvasContext2D");
function imageSourceToBitmapData(imageSource) {
  let width = imageSource.width;
  let height = imageSource.height;
  if (width <= 0 || height <= 0) return null;
  let canvas =
    typeof OffscreenCanvas < "u"
      ? new OffscreenCanvas(width, height)
      : typeof document < "u"
        ? Object.assign(document.createElement("canvas"), { width, height })
        : null;
  let context = canvas?.getContext("2d", { willReadFrequently: true }) ?? null;
  if (canvas == null || !isCanvasContext2D(context)) return null;
  context.clearRect(0, 0, width, height);
  context.drawImage(imageSource, 0, 0, width, height);
  let imageData = context.getImageData(0, 0, width, height);
  let bitmapData = new BitmapData(width, height, true, 0);
  let pixels = new Array(width * height);
  for (let byteIndex = 0, pixelIndex = 0; byteIndex < imageData.data.length; byteIndex += 4, pixelIndex++) {
    let red = imageData.data[byteIndex] ?? 0;
    let green = imageData.data[byteIndex + 1] ?? 0;
    let blue = imageData.data[byteIndex + 2] ?? 0;
    let alpha = imageData.data[byteIndex + 3] ?? 0;
    pixels[pixelIndex] = (((alpha & 255) << 24) | (red << 16) | (green << 8) | blue) >>> 0;
  }
  bitmapData.setVector(bitmapData.rect, pixels);
  return bitmapData;
}
__name(imageSourceToBitmapData, "imageSourceToBitmapData_");
