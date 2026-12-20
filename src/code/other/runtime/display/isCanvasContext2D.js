function isCanvasContext2D(i) {
  return i != null && "getImageData" in i && "drawImage" in i && "clearRect" in i;
}
__name(isCanvasContext2D, "isCanvasContext2D");
function imageSourceToBitmapData(i) {
  let width = i.width;
  let height = i.height;
  if (width <= 0 || height <= 0) return null;
  let r =
    typeof OffscreenCanvas < "u"
      ? new OffscreenCanvas(width, height)
      : typeof document < "u"
        ? Object.assign(document.createElement("canvas"), { width, height })
        : null;
  let context = r?.getContext("2d", { willReadFrequently: true }) ?? null;
  if (r == null || !isCanvasContext2D(context)) return null;
  context.clearRect(0, 0, width, height);
  context.drawImage(i, 0, 0, width, height);
  let imageData = context.getImageData(0, 0, width, height);
  let bitmapData = new BitmapData(width, height, true, 0);
  let d = new Array(width * height);
  for (let c = 0, f = 0; c < imageData.data.length; c += 4, f++) {
    let l = imageData.data[c] ?? 0;
    let b = imageData.data[c + 1] ?? 0;
    let _ = imageData.data[c + 2] ?? 0;
    let u = imageData.data[c + 3] ?? 0;
    d[f] = (((u & 255) << 24) | (l << 16) | (b << 8) | _) >>> 0;
  }
  bitmapData.setVector(bitmapData.rect, d);
  return bitmapData;
}
__name(imageSourceToBitmapData, "imageSourceToBitmapData_");
