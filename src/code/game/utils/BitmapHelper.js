var BitmapHelper = class BitmapHelper {
  static {
    __name(this, "BitmapHelper");
  }
  static resizeBitmapData(e, t) {
    let r = new BitmapData(Math.round(e.width * t), Math.round(e.height * t), true, 16777215);
    let a = new FlashMatrix(r.width / e.width, 0, 0, r.height / e.height, 0, 0);
    r.draw(e, a, null, null, null, true);
    return r;
  }
  static resampleBitmapData(e, t) {
    if (t >= 1) return BitmapHelper.resizeBitmapData(e, t);
    let r = e.clone();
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
