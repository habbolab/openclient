function createColorButtonBitmap(baseBitmapData, overlayBitmapData, fillColor) {
  let bitmapData = new BitmapData(overlayBitmapData.width, overlayBitmapData.height, true, fillColor);
  bitmapData.copyPixels(baseBitmapData, baseBitmapData.rect, new FlashPoint(0, 0));
  bitmapData.copyPixels(overlayBitmapData, overlayBitmapData.rect, new FlashPoint(0, 0), null, null, true);
  return new Bitmap(bitmapData);
}
__name(createColorButtonBitmap, "createColorButtonBitmap");
