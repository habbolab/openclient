function getIdentityPaletteCanvas(i) {
  let e = identityPaletteCanvases.get(i);
  if (e !== void 0) return e;
  let canvasSurface = createCanvasSurface(256, 1);
  let canvasContext2d = getCanvasContext2d(canvasSurface);
  if (canvasSurface == null || canvasContext2d == null) {
    identityPaletteCanvases.set(i, null);
    return null;
  }
  let imageData = canvasContext2d.createImageData(256, 1);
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
    writeArgbPixel(imageData.data, s * 4, o >>> 0);
  }
  canvasContext2d.putImageData(imageData, 0, 0);
  identityPaletteCanvases.set(i, canvasSurface);
  return canvasSurface;
}
__name(getIdentityPaletteCanvas, "getIdentityPaletteCanvas");
