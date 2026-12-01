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
    let l = f.getImage(t, true, a);
    let b = new BitmapData(s, o, true, 0);
    if (l == null) return b;
    let _ = (o - c) / 2;
    let u = new FlashRectangle(
      (HabboFaceFocuser.FACE_CROP_X[r] ?? 0) * a,
      (HabboFaceFocuser.FACE_CROP_Y[r] ?? 0) * a,
      d,
      c,
    );
    b.copyPixels(l, u, new FlashPoint(0, _));
    return b;
  }
  static cutCircleFromBitmap(e, t) {
    let r = e.width;
    let a = e.height;
    let s = new BitmapData(r, a, true, 0);
    let o = r / 2;
    let d = a / 2;
    let c = t * t;
    for (let f = 0; f < a; f++)
      for (let l = 0; l < r; l++) {
        let b = l - o;
        let _ = f - d;
        if (b * b + _ * _ <= c) {
          s.setPixel32(l, f, e.getPixel32(l, f));
        }
      }
    return s;
  }
};
