function createPaletteCanvas(i, e) {
  if (i == null || i.length === 0) return getIdentityPaletteCanvas(e);
  if (isZeroPalette(i)) return getTransparentPaletteCanvas();
  let canvasSurface = createCanvasSurface(256, 1);
  let canvasContext2d = getCanvasContext2d(canvasSurface);
  if (canvasSurface == null || canvasContext2d == null) return null;
  let imageData = canvasContext2d.createImageData(256, 1);
  for (let s = 0; s < 256; s++) writeArgbPixel(imageData.data, s * 4, Number(i[s] ?? 0) >>> 0);
  canvasContext2d.putImageData(imageData, 0, 0);
  return canvasSurface;
}
__name(createPaletteCanvas, "createPaletteCanvas");
