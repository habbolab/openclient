var RenderDropShadowFilter = DropShadowFilter;
var BitmapDataChannel = { ALPHA: 8, BLUE: 4, GREEN: 2, RED: 1 };
function blurCanvasPixels(i, e) {
  let { width: t, height: r } = i;
  let canvasContext2d = getCanvasContext2d(i);
  let canvasSurface = createCanvasSurface(t, r);
  let canvasContext2d2 = getCanvasContext2d(canvasSurface);
  if (!canvasContext2d || !canvasContext2d2 || !canvasSurface) return null;
  let imageData = canvasContext2d.getImageData(0, 0, t, r);
  let c = new Uint8Array(imageData.data);
  let f = new Uint8Array(c.length);
  for (let i = 0; i < c.length; i += 4) for (let j = 0; j < 3; j++) c[i + j] = Math.round((c[i + j] * c[i + 3]) / 255);
  for (let i = 0; i < e.quality; i++) {
    if (e.blurX > 1) {
      boxBlurPass(c, f, t, r, 4, t * 4, e.blurX);
      [c, f] = [f, c];
    }
    if (e.blurY > 1) {
      boxBlurPass(c, f, r, t, t * 4, 4, e.blurY);
      [c, f] = [f, c];
    }
  }
  for (let i = 0; i < c.length; i += 4) {
    let b = c[i + 3];
    for (let j = 0; j < 3; j++) imageData.data[i + j] = b ? (c[i + j] * 255) / b : 0;
    imageData.data[i + 3] = b;
  }
  canvasContext2d2.putImageData(imageData, 0, 0);
  return canvasSurface;
}
__name(blurCanvasPixels, "blurCanvasPixels");
