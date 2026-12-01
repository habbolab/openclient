var RenderDropShadowFilter = DropShadowFilter;
var BitmapDataChannel = { ALPHA: 8, BLUE: 4, GREEN: 2, RED: 1 };
function blurCanvasPixels(i, e) {
  let { width: t, height: r } = i;
  let a = getCanvasContext2d(i);
  let s = createCanvasSurface(t, r);
  let o = getCanvasContext2d(s);
  if (!a || !o || !s) return null;
  let d = a.getImageData(0, 0, t, r);
  let c = new Uint8Array(d.data);
  let f = new Uint8Array(c.length);
  for (let l = 0; l < c.length; l += 4) for (let b = 0; b < 3; b++) c[l + b] = Math.round((c[l + b] * c[l + 3]) / 255);
  for (let l = 0; l < e.quality; l++) {
    if (e.blurX > 1) {
      boxBlurPass(c, f, t, r, 4, t * 4, e.blurX);
      [c, f] = [f, c];
    }
    if (e.blurY > 1) {
      boxBlurPass(c, f, r, t, t * 4, 4, e.blurY);
      [c, f] = [f, c];
    }
  }
  for (let l = 0; l < c.length; l += 4) {
    let b = c[l + 3];
    for (let _ = 0; _ < 3; _++) d.data[l + _] = b ? (c[l + _] * 255) / b : 0;
    d.data[l + 3] = b;
  }
  o.putImageData(d, 0, 0);
  return s;
}
__name(blurCanvasPixels, "blurCanvasPixels");
