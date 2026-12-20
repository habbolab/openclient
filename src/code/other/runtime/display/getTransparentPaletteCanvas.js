function getTransparentPaletteCanvas() {
  if (transparentPaletteCanvas !== void 0) return transparentPaletteCanvas;
  let canvasSurface = createCanvasSurface(256, 1);
  let canvasContext2d = getCanvasContext2d(canvasSurface);
  return canvasSurface == null || canvasContext2d == null
    ? ((transparentPaletteCanvas = null), null)
    : (canvasContext2d.clearRect(0, 0, 256, 1), (transparentPaletteCanvas = canvasSurface), transparentPaletteCanvas);
}
__name(getTransparentPaletteCanvas, "getTransparentPaletteCanvas");
