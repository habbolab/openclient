function createTiledBitmap(width, height, tile) {
  let bitmapData = new BitmapData(width, height, true, 0);
  for (let offsetY = 0; offsetY < height; offsetY += tile.height)
    for (let j = 0; j < width; j += tile.width) bitmapData.copyPixels(tile, tile.rect, new FlashPoint(j, offsetY));
  return bitmapData;
}
__name(createTiledBitmap, "createTiledBitmap");
