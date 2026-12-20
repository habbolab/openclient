function drawScaledBitmapRegion(targetBitmap, sourceBitmap, sourceRect, targetRect) {
  if (sourceRect.width <= 0 || sourceRect.height <= 0 || targetRect.width <= 0 || targetRect.height <= 0) return;
  if (sourceRect.width === targetRect.width && sourceRect.height === targetRect.height) {
    targetBitmap.copyPixels(sourceBitmap, sourceRect, new FlashPoint(targetRect.x, targetRect.y));
    return;
  }
  let bitmapData = new BitmapData(sourceRect.width, sourceRect.height, true, 0);
  bitmapData.copyPixels(sourceBitmap, sourceRect, new FlashPoint(0, 0));
  targetBitmap.draw(
    bitmapData,
    new FlashMatrix(
      targetRect.width / sourceRect.width,
      0,
      0,
      targetRect.height / sourceRect.height,
      targetRect.x,
      targetRect.y,
    ),
  );
  bitmapData.dispose();
}
__name(drawScaledBitmapRegion, "drawScaledBitmapRegion");
