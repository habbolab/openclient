var MathUtil = class MathUtil {
  static {
    __name(this, "MathUtil");
  }
  static normalize(value, min, max) {
    return (value - min) / (max - min);
  }
  static lerp(amount, from, to) {
    return amount * (to - from) + from;
  }
  static clamp(value, min = 0, max = 1) {
    return Math.max(min, Math.min(max, value));
  }
  static map(value, inMin, inMax, outMin, outMax) {
    return MathUtil.lerp(MathUtil.normalize(value, inMin, inMax), outMin, outMax);
  }
  static rectangleTransformMatrix(sourceRectangle, targetRectangle) {
    let flashMatrix = new FlashMatrix();
    flashMatrix.a = targetRectangle.width / sourceRectangle.width;
    flashMatrix.d = targetRectangle.height / sourceRectangle.height;
    flashMatrix.tx = targetRectangle.x - sourceRectangle.x * flashMatrix.a;
    flashMatrix.ty = targetRectangle.y - sourceRectangle.y * flashMatrix.d;
    return flashMatrix;
  }
};
