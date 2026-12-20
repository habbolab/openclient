function drawScaledBitmapRegion(i, e, t, r) {
  if (t.width <= 0 || t.height <= 0 || r.width <= 0 || r.height <= 0) return;
  if (t.width === r.width && t.height === r.height) {
    i.copyPixels(e, t, new FlashPoint(r.x, r.y));
    return;
  }
  let bitmapData = new BitmapData(t.width, t.height, true, 0);
  bitmapData.copyPixels(e, t, new FlashPoint(0, 0));
  i.draw(bitmapData, new FlashMatrix(r.width / t.width, 0, 0, r.height / t.height, r.x, r.y));
  bitmapData.dispose();
}
__name(drawScaledBitmapRegion, "drawScaledBitmapRegion");
