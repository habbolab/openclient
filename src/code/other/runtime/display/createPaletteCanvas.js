function createPaletteCanvas(i, e) {
  if (i == null || i.length === 0) return getIdentityPaletteCanvas(e);
  if (isZeroPalette(i)) return getTransparentPaletteCanvas();
  let t = createCanvasSurface(256, 1);
  let r = getCanvasContext2d(t);
  if (t == null || r == null) return null;
  let a = r.createImageData(256, 1);
  for (let s = 0; s < 256; s++) writeArgbPixel(a.data, s * 4, Number(i[s] ?? 0) >>> 0);
  r.putImageData(a, 0, 0);
  return t;
}
__name(createPaletteCanvas, "createPaletteCanvas");
