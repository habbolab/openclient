function loadImageElement(i) {
  return new Promise((e, t) => {
    let r = new Image();
    r.onload = () => e(r);
    r.onerror = () => t(new Error("IOError: Image load failed"));
    r.src = i;
  });
}
__name(loadImageElement, "loadImageElement_");
function bitmapDataFromImageSource(i, e, t) {
  let r = Math.max(1, Math.ceil(e));
  let a = Math.max(1, Math.ceil(t));
  let s = typeof OffscreenCanvas < "u" ? new OffscreenCanvas(r, a) : document.createElement("canvas");
  s.width = r;
  s.height = a;
  let o = s.getContext("2d", { willReadFrequently: true });
  if (o == null) throw new Error("IOError: Missing 2D context");
  o.drawImage(i, 0, 0, r, a);
  let d = o.getImageData(0, 0, r, a);
  return BitmapData.fromRgbaBytes(r, a, d.data);
}
__name(bitmapDataFromImageSource, "bitmapDataFromImageSource");
