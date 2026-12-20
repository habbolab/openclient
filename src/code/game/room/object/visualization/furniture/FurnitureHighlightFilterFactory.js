var FurnitureHighlightFilterFactory = class {
  static {
    __name(this, "FurnitureHighlightFilterFactory");
  }
  static STRENGTH_STEP = 5;
  static quantizeStrength(strength) {
    return Number.isNaN(strength) || strength <= 0
      ? 0
      : strength >= 100
        ? 100
        : Math.max(this.STRENGTH_STEP, Math.round(strength / this.STRENGTH_STEP) * this.STRENGTH_STEP);
  }
  static usesCompositeSilhouette(type) {
    type |= 0;
    return (
      type === FurniHighlightType.OUTLINE ||
      type === FurniHighlightType.SOFT_GLOW ||
      type === FurniHighlightType.GLOW_WITH_OUTLINE
    );
  }
  static create(type, color, strength) {
    type |= 0;
    color |= 0;
    strength |= 0;
    if (strength <= 0) return null;
    let intensity = Math.min(100, strength) / 100;
    let tintColor = color & 16777215;
    switch (type) {
      case FurniHighlightType.OUTLINE:
        return [
          new GlowFilter(tintColor, intensity, 2 + 2 * intensity, 2 + 2 * intensity, 2 + 5 * intensity, 1, false, true),
        ];
      case FurniHighlightType.SOFT_GLOW:
        return [
          new GlowFilter(
            tintColor,
            0.75 * intensity,
            6 + 6 * intensity,
            6 + 6 * intensity,
            1.5 + 1.5 * intensity,
            1,
            false,
            true,
          ),
        ];
      case FurniHighlightType.DARKEN:
        return [this.createDarkenFilter(intensity)];
      case FurniHighlightType.COLOR_TINT:
        return [this.createColorTintFilter(tintColor, intensity * (tintColor === 0 ? 1 : 1.35))];
      case FurniHighlightType.BRIGHTEN:
        return [this.createBrightenFilter(intensity)];
      case FurniHighlightType.GLOW_WITH_OUTLINE:
        return [
          new GlowFilter(
            tintColor,
            0.55 * intensity,
            14 + 10 * intensity,
            14 + 10 * intensity,
            1.5 + 1.5 * intensity,
            1,
            false,
            true,
          ),
          new GlowFilter(16777215, 0.9 * intensity, 2, 2, 6 + 6 * intensity, 1, false, true),
        ];
      default:
        return null;
    }
  }
  static createColorTintFilter(color, intensity) {
    let red = ((color >> 16) & 255) / 255;
    let green = ((color >> 8) & 255) / 255;
    let blue = (color & 255) / 255;
    let tintAmount = 0.65 * intensity;
    let crossTalk = tintAmount * 0.05;
    let offset = 35 * intensity;
    return new FlashColorMatrixFilter([
      1 - tintAmount + tintAmount * red,
      crossTalk * green,
      crossTalk * blue,
      0,
      red * offset,
      crossTalk * red,
      1 - tintAmount + tintAmount * green,
      crossTalk * blue,
      0,
      green * offset,
      crossTalk * red,
      crossTalk * green,
      1 - tintAmount + tintAmount * blue,
      0,
      blue * offset,
      0,
      0,
      0,
      1,
      0,
    ]);
  }
  static createDarkenFilter(intensity) {
    let multiplier = 1 - 0.65 * intensity;
    return new FlashColorMatrixFilter([
      multiplier,
      0,
      0,
      0,
      0,
      0,
      multiplier,
      0,
      0,
      0,
      0,
      0,
      multiplier,
      0,
      0,
      0,
      0,
      0,
      1,
      0,
    ]);
  }
  static createBrightenFilter(intensity) {
    let multiplier = 1 + 0.78 * intensity;
    let offset = 36 * intensity;
    return new FlashColorMatrixFilter([
      multiplier,
      0,
      0,
      0,
      offset,
      0,
      multiplier,
      0,
      0,
      offset,
      0,
      0,
      multiplier,
      0,
      offset,
      0,
      0,
      0,
      1,
      0,
    ]);
  }
};
