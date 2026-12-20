function createPaletteCanvas(palette, channel) {
  if (palette == null || palette.length === 0) return getIdentityPaletteCanvas(channel);
  if (isZeroPalette(palette)) return getTransparentPaletteCanvas();
  let canvasSurface = createCanvasSurface(256, 1);
  let canvasContext2d = getCanvasContext2d(canvasSurface);
  if (canvasSurface == null || canvasContext2d == null) return null;
  let imageData = canvasContext2d.createImageData(256, 1);
  for (let i = 0; i < 256; i++) writeArgbPixel(imageData.data, i * 4, Number(palette[i] ?? 0) >>> 0);
  canvasContext2d.putImageData(imageData, 0, 0);
  return canvasSurface;
}
__name(createPaletteCanvas, "createPaletteCanvas");
