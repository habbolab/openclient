function createVerticalGradientBitmap(i, e, t, r) {
  let bitmapData = new BitmapData(i, e, false, 4278190080);
  let s = (t >>> 16) & 255;
  let o = (t >>> 8) & 255;
  let d = t & 255;
  let c = (r >>> 16) & 255;
  let f = (r >>> 8) & 255;
  let l = r & 255;
  for (let b = 0; b < e; b++) {
    let _ = e <= 1 ? 0 : b / (e - 1);
    let u = Math.round(s + (c - s) * _);
    let p = Math.round(o + (f - o) * _);
    let m = Math.round(d + (l - d) * _);
    let v = ((255 << 24) | (u << 16) | (p << 8) | m) >>> 0;
    for (let j = 0; j < i; j++) bitmapData.setPixel32(j, b, v);
  }
  return bitmapData;
}
__name(createVerticalGradientBitmap, "createVerticalGradientBitmap");
