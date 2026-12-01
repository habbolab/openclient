function getIdentityPaletteCanvas(i) {
  let e = identityPaletteCanvases.get(i);
  if (e !== void 0) return e;
  let t = createCanvasSurface(256, 1);
  let r = getCanvasContext2d(t);
  if (t == null || r == null) {
    identityPaletteCanvases.set(i, null);
    return null;
  }
  let a = r.createImageData(256, 1);
  for (let s = 0; s < 256; s++) {
    let o = 0;
    switch (i) {
      case BitmapDataChannel.RED:
        o = (255 << 24) | (s << 16);
        break;
      case BitmapDataChannel.GREEN:
        o = (255 << 24) | (s << 8);
        break;
      case BitmapDataChannel.BLUE:
        o = (255 << 24) | s;
        break;
      case BitmapDataChannel.ALPHA:
        o = s << 24;
        break;
    }
    writeArgbPixel(a.data, s * 4, o >>> 0);
  }
  r.putImageData(a, 0, 0);
  identityPaletteCanvases.set(i, t);
  return t;
}
__name(getIdentityPaletteCanvas, "getIdentityPaletteCanvas");
