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
    let flashMatrix = new FlashMatrix();
    flashMatrix.a = t.width / e.width;
    flashMatrix.d = t.height / e.height;
    flashMatrix.tx = t.x - e.x * flashMatrix.a;
    flashMatrix.ty = t.y - e.y * flashMatrix.d;
    return flashMatrix;
  }
};
