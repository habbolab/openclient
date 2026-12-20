var RenderDropShadowFilter = DropShadowFilter;
var BitmapDataChannel = { ALPHA: 8, BLUE: 4, GREEN: 2, RED: 1 };
function blurCanvasPixels(canvas, blurSettings) {
  let { width, height } = canvas;
  let canvasContext2d = getCanvasContext2d(canvas);
  let canvasSurface = createCanvasSurface(width, height);
  let canvasContext2d2 = getCanvasContext2d(canvasSurface);
  if (!canvasContext2d || !canvasContext2d2 || !canvasSurface) return null;
  let imageData = canvasContext2d.getImageData(0, 0, width, height);
  let pixels = new Uint8Array(imageData.data);
  let scratchPixels = new Uint8Array(pixels.length);
  for (let i = 0; i < pixels.length; i += 4)
    for (let j = 0; j < 3; j++) pixels[i + j] = Math.round((pixels[i + j] * pixels[i + 3]) / 255);
  for (let i = 0; i < blurSettings.quality; i++) {
    if (blurSettings.blurX > 1) {
      boxBlurPass(pixels, scratchPixels, width, height, 4, width * 4, blurSettings.blurX);
      [pixels, scratchPixels] = [scratchPixels, pixels];
    }
    if (blurSettings.blurY > 1) {
      boxBlurPass(pixels, scratchPixels, height, width, width * 4, 4, blurSettings.blurY);
      [pixels, scratchPixels] = [scratchPixels, pixels];
    }
  }
  for (let i = 0; i < pixels.length; i += 4) {
    let alpha = pixels[i + 3];
    for (let j = 0; j < 3; j++) imageData.data[i + j] = alpha ? (pixels[i + j] * 255) / alpha : 0;
    imageData.data[i + 3] = alpha;
  }
  canvasContext2d2.putImageData(imageData, 0, 0);
  return canvasSurface;
}
__name(blurCanvasPixels, "blurCanvasPixels");
