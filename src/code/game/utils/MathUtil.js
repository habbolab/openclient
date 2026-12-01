var MathUtil = class MathUtil {
  static {
    __name(this, "MathUtil");
  }
  static normalize(e, t, r) {
    return (e - t) / (r - t);
  }
  static lerp(e, t, r) {
    return e * (r - t) + t;
  }
  static clamp(e, t = 0, r = 1) {
    return Math.max(t, Math.min(r, e));
  }
  static map(e, t, r, a, s) {
    return MathUtil.lerp(MathUtil.normalize(e, t, r), a, s);
  }
  static rectangleTransformMatrix(e, t) {
    let r = new FlashMatrix();
    r.a = t.width / e.width;
    r.d = t.height / e.height;
    r.tx = t.x - e.x * r.a;
    r.ty = t.y - e.y * r.d;
    return r;
  }
};
