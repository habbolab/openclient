function createTiledBitmap(i, e, t) {
  let bitmapData = new BitmapData(i, e, true, 0);
  for (let a = 0; a < e; a += t.height)
    for (let j = 0; j < i; j += t.width) bitmapData.copyPixels(t, t.rect, new FlashPoint(j, a));
  return bitmapData;
}
__name(createTiledBitmap, "createTiledBitmap");
