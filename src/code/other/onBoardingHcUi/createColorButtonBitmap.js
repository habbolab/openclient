function createColorButtonBitmap(i, e, t) {
  let r = new BitmapData(e.width, e.height, true, t);
  r.copyPixels(i, i.rect, new FlashPoint(0, 0));
  r.copyPixels(e, e.rect, new FlashPoint(0, 0), null, null, true);
  return new Bitmap(r);
}
__name(createColorButtonBitmap, "createColorButtonBitmap");
