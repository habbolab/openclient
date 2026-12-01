function isCanvasContext2D(i) {
  return i != null && "getImageData" in i && "drawImage" in i && "clearRect" in i;
}
__name(isCanvasContext2D, "isCanvasContext2D");
function imageSourceToBitmapData(i) {
  let e = i.width;
  let t = i.height;
  if (e <= 0 || t <= 0) return null;
  let r =
    typeof OffscreenCanvas < "u"
      ? new OffscreenCanvas(e, t)
      : typeof document < "u"
        ? Object.assign(document.createElement("canvas"), { width: e, height: t })
        : null;
  let a = r?.getContext("2d", { willReadFrequently: true }) ?? null;
  if (r == null || !isCanvasContext2D(a)) return null;
  a.clearRect(0, 0, e, t);
  a.drawImage(i, 0, 0, e, t);
  let s = a.getImageData(0, 0, e, t);
  let o = new BitmapData(e, t, true, 0);
  let d = new Array(e * t);
  for (let c = 0, f = 0; c < s.data.length; c += 4, f++) {
    let l = s.data[c] ?? 0;
    let b = s.data[c + 1] ?? 0;
    let _ = s.data[c + 2] ?? 0;
    let u = s.data[c + 3] ?? 0;
    d[f] = (((u & 255) << 24) | (l << 16) | (b << 8) | _) >>> 0;
  }
  o.setVector(o.rect, d);
  return o;
}
__name(imageSourceToBitmapData, "imageSourceToBitmapData_");
