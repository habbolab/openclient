var CollectionProgressColorUtil = class CollectionProgressColorUtil {
  static {
    __name(this, "CollectionProgressColorUtil");
  }
  static NO_DISPLAY = 0;
  static MIN_PROGRESS = 1;
  static MID_PROGRESS = 50;
  static endPercentage = 99;
  static startColor = 12278528;
  static midColor = 12952320;
  static endColor = 8958976;
  static notStartedColor = 8912917;
  static completionColor = 37130;
  static getColor(e, t) {
    if (e === t) return CollectionProgressColorUtil.completionColor;
    if (e === 0) return CollectionProgressColorUtil.notStartedColor;
    let r = (e * 100) / t;
    if (r <= CollectionProgressColorUtil.MID_PROGRESS) {
      let s =
        (r - CollectionProgressColorUtil.MIN_PROGRESS) /
        (CollectionProgressColorUtil.MID_PROGRESS - CollectionProgressColorUtil.MIN_PROGRESS);
      return CollectionProgressColorUtil.interpolate(
        CollectionProgressColorUtil.startColor,
        CollectionProgressColorUtil.midColor,
        s,
      );
    }
    let a =
      (r - CollectionProgressColorUtil.MID_PROGRESS) /
      (CollectionProgressColorUtil.endPercentage - CollectionProgressColorUtil.MID_PROGRESS);
    return CollectionProgressColorUtil.interpolate(
      CollectionProgressColorUtil.midColor,
      CollectionProgressColorUtil.endColor,
      a,
    );
  }
  static interpolate(e, t, r) {
    let a = CollectionProgressColorUtil.hexToRGB(e);
    let s = CollectionProgressColorUtil.hexToRGB(t);
    return CollectionProgressColorUtil.RGBToHex(a.r + r * (s.r - a.r), a.g + r * (s.g - a.g), a.b + r * (s.b - a.b));
  }
  static hexToRGB(e) {
    return { r: (e >> 16) & 255, g: (e >> 8) & 255, b: e & 255 };
  }
  static RGBToHex(e, t, r) {
    return ((Math.round(e) << 16) | (Math.round(t) << 8) | Math.round(r)) >>> 0;
  }
};
