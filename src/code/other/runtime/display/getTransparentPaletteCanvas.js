function getTransparentPaletteCanvas() {
  if (transparentPaletteCanvas !== void 0) return transparentPaletteCanvas;
  let i = createCanvasSurface(256, 1);
  let e = getCanvasContext2d(i);
  return i == null || e == null
    ? ((transparentPaletteCanvas = null), null)
    : (e.clearRect(0, 0, 256, 1), (transparentPaletteCanvas = i), transparentPaletteCanvas);
}
__name(getTransparentPaletteCanvas, "getTransparentPaletteCanvas");
