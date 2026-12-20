var HabboFaceFocuser = class HabboFaceFocuser {
  static {
    __name(this, "HabboFaceFocuser");
  }
  static FACE_CROP_X = [-100, -100, 21, 21, -100, -100, -100, -100, -100];
  static FACE_CROP_Y = [-100, -100, 28, 30, -100, -100, -100, -100, -100];
  static ICON_HEIGHT_NORMAL = 50;
  static ICON_WIDTH_NORMAL = 50;
  static focusUserFace(e, t, r, a, s = -1, o = -1) {
    let d = HabboFaceFocuser.ICON_WIDTH_NORMAL * a;
    let c = HabboFaceFocuser.ICON_HEIGHT_NORMAL * a;
    if (s === -1) {
      s = d;
    }
    if (o === -1) {
      o = c;
    }
    let f = e;
    f.setDirection(t, r);
    let image = f.getImage(t, true, a);
    let bitmapData = new BitmapData(s, o, true, 0);
    if (image == null) return bitmapData;
    let _ = (o - c) / 2;
    let flashRectangle = new FlashRectangle(
      (HabboFaceFocuser.FACE_CROP_X[r] ?? 0) * a,
      (HabboFaceFocuser.FACE_CROP_Y[r] ?? 0) * a,
      d,
      c,
    );
    bitmapData.copyPixels(image, flashRectangle, new FlashPoint(0, _));
    return bitmapData;
  }
  static cutCircleFromBitmap(bitmapData, t) {
    let width = bitmapData.width;
    let height = bitmapData.height;
    let bitmapData2 = new BitmapData(width, height, true, 0);
    let o = width / 2;
    let d = height / 2;
    let c = t * t;
    for (let i = 0; i < height; i++)
      for (let j = 0; j < width; j++) {
        let b = j - o;
        let _ = i - d;
        if (b * b + _ * _ <= c) {
          bitmapData2.setPixel32(j, i, bitmapData.getPixel32(j, i));
        }
      }
    return bitmapData2;
  }
};
