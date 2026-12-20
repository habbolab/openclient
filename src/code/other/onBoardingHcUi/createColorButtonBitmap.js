function createColorButtonBitmap(i, e, t) {
  let bitmapData = new BitmapData(e.width, e.height, true, t);
  bitmapData.copyPixels(i, i.rect, new FlashPoint(0, 0));
  bitmapData.copyPixels(e, e.rect, new FlashPoint(0, 0), null, null, true);
  return new Bitmap(bitmapData);
}
__name(createColorButtonBitmap, "createColorButtonBitmap");
