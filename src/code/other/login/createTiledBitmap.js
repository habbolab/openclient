function createTiledBitmap(i, e, t) {
  let r = new BitmapData(i, e, true, 0);
  for (let a = 0; a < e; a += t.height)
    for (let s = 0; s < i; s += t.width) r.copyPixels(t, t.rect, new FlashPoint(s, a));
  return r;
}
__name(createTiledBitmap, "createTiledBitmap");
