function loadImageElement(i) {
  return new Promise((e, t) => {
    let image = new Image();
    image.onload = () => e(image);
    image.onerror = () => t(new Error("IOError: Image load failed"));
    image.src = i;
  });
}
__name(loadImageElement, "loadImageElement_");
function bitmapDataFromImageSource(i, e, t) {
  let r = Math.max(1, Math.ceil(e));
  let a = Math.max(1, Math.ceil(t));
  let s = typeof OffscreenCanvas < "u" ? new OffscreenCanvas(r, a) : document.createElement("canvas");
  s.width = r;
  s.height = a;
  let context = s.getContext("2d", { willReadFrequently: true });
  if (context == null) throw new Error("IOError: Missing 2D context");
  context.drawImage(i, 0, 0, r, a);
  let imageData = context.getImageData(0, 0, r, a);
  return BitmapData.fromRgbaBytes(r, a, imageData.data);
}
__name(bitmapDataFromImageSource, "bitmapDataFromImageSource");
