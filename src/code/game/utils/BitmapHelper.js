var BitmapHelper = class BitmapHelper {
  static {
    __name(this, "BitmapHelper");
  }
  static resizeBitmapData(bitmapData, t) {
    let bitmapData2 = new BitmapData(
      Math.round(bitmapData.width * t),
      Math.round(bitmapData.height * t),
      true,
      16777215,
    );
    let flashMatrix = new FlashMatrix(
      bitmapData2.width / bitmapData.width,
      0,
      0,
      bitmapData2.height / bitmapData.height,
      0,
      0,
    );
    bitmapData2.draw(bitmapData, flashMatrix, null, null, null, true);
    return bitmapData2;
  }
  static resampleBitmapData(bitmapData, t) {
    if (t >= 1) return BitmapHelper.resizeBitmapData(bitmapData, t);
    let r = bitmapData.clone();
    let a = 1;
    do
      if (t < 0.5 * a) {
        r = BitmapHelper.resizeBitmapData(r, 0.5);
        a = 0.5 * a;
      } else {
        r = BitmapHelper.resizeBitmapData(r, t / a);
        a = t;
      }
    while (a !== t);
    return r;
  }
};
