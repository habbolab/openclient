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
  static getColor(collectedItemCount, totalItemCount) {
    if (collectedItemCount === totalItemCount) return CollectionProgressColorUtil.completionColor;
    if (collectedItemCount === 0) return CollectionProgressColorUtil.notStartedColor;
    let percentage = (collectedItemCount * 100) / totalItemCount;
    if (percentage <= CollectionProgressColorUtil.MID_PROGRESS) {
      let lowerFactor =
        (percentage - CollectionProgressColorUtil.MIN_PROGRESS) /
        (CollectionProgressColorUtil.MID_PROGRESS - CollectionProgressColorUtil.MIN_PROGRESS);
      return CollectionProgressColorUtil.interpolate(
        CollectionProgressColorUtil.startColor,
        CollectionProgressColorUtil.midColor,
        lowerFactor,
      );
    }
    let upperFactor =
      (percentage - CollectionProgressColorUtil.MID_PROGRESS) /
      (CollectionProgressColorUtil.endPercentage - CollectionProgressColorUtil.MID_PROGRESS);
    return CollectionProgressColorUtil.interpolate(
      CollectionProgressColorUtil.midColor,
      CollectionProgressColorUtil.endColor,
      upperFactor,
    );
  }
  static interpolate(startColor, endColor, factor) {
    let startRgb = CollectionProgressColorUtil.hexToRGB(startColor);
    let endRgb = CollectionProgressColorUtil.hexToRGB(endColor);
    return CollectionProgressColorUtil.RGBToHex(
      startRgb.r + factor * (endRgb.r - startRgb.r),
      startRgb.g + factor * (endRgb.g - startRgb.g),
      startRgb.b + factor * (endRgb.b - startRgb.b),
    );
  }
  static hexToRGB(color) {
    return { r: (color >> 16) & 255, g: (color >> 8) & 255, b: color & 255 };
  }
  static RGBToHex(red, green, blue) {
    return ((Math.round(red) << 16) | (Math.round(green) << 8) | Math.round(blue)) >>> 0;
  }
};
