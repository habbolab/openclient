function getIdentityPaletteCanvas(channel) {
  let cachedCanvas = identityPaletteCanvases.get(channel);
  if (cachedCanvas !== void 0) return cachedCanvas;
  let canvasSurface = createCanvasSurface(256, 1);
  let canvasContext2d = getCanvasContext2d(canvasSurface);
  if (canvasSurface == null || canvasContext2d == null) {
    identityPaletteCanvases.set(channel, null);
    return null;
  }
  let imageData = canvasContext2d.createImageData(256, 1);
  for (let index = 0; index < 256; index++) {
    let argb = 0;
    switch (channel) {
      case BitmapDataChannel.RED:
        argb = (255 << 24) | (index << 16);
        break;
      case BitmapDataChannel.GREEN:
        argb = (255 << 24) | (index << 8);
        break;
      case BitmapDataChannel.BLUE:
        argb = (255 << 24) | index;
        break;
      case BitmapDataChannel.ALPHA:
        argb = index << 24;
        break;
    }
    writeArgbPixel(imageData.data, index * 4, argb >>> 0);
  }
  canvasContext2d.putImageData(imageData, 0, 0);
  identityPaletteCanvases.set(channel, canvasSurface);
  return canvasSurface;
}
__name(getIdentityPaletteCanvas, "getIdentityPaletteCanvas");
