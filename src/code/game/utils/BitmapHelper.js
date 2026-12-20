var BitmapHelper = class BitmapHelper {
  static {
    __name(this, "BitmapHelper");
  }
  static resizeBitmapData(bitmapData, scale) {
    let resized = new BitmapData(
      Math.round(bitmapData.width * scale),
      Math.round(bitmapData.height * scale),
      true,
      16777215,
    );
    let flashMatrix = new FlashMatrix(resized.width / bitmapData.width, 0, 0, resized.height / bitmapData.height, 0, 0);
    resized.draw(bitmapData, flashMatrix, null, null, null, true);
    return resized;
  }
  static resampleBitmapData(bitmapData, scale) {
    if (scale >= 1) return BitmapHelper.resizeBitmapData(bitmapData, scale);
    let resampled = bitmapData.clone();
    let currentScale = 1;
    do
      if (scale < 0.5 * currentScale) {
        resampled = BitmapHelper.resizeBitmapData(resampled, 0.5);
        currentScale = 0.5 * currentScale;
      } else {
        resampled = BitmapHelper.resizeBitmapData(resampled, scale / currentScale);
        currentScale = scale;
      }
    while (currentScale !== scale);
    return resampled;
  }
};
