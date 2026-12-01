var FurnitureHighlightFilterFactory = class {
  static {
    __name(this, "FurnitureHighlightFilterFactory");
  }
  static STRENGTH_STEP = 5;
  static quantizeStrength(e) {
    return Number.isNaN(e) || e <= 0
      ? 0
      : e >= 100
        ? 100
        : Math.max(this.STRENGTH_STEP, Math.round(e / this.STRENGTH_STEP) * this.STRENGTH_STEP);
  }
  static usesCompositeSilhouette(e) {
    e |= 0;
    return (
      e === FurniHighlightType.OUTLINE ||
      e === FurniHighlightType.SOFT_GLOW ||
      e === FurniHighlightType.GLOW_WITH_OUTLINE
    );
  }
  static create(e, t, r) {
    e |= 0;
    t |= 0;
    r |= 0;
    if (r <= 0) return null;
    let a = Math.min(100, r) / 100;
    let s = t & 16777215;
    switch (e) {
      case FurniHighlightType.OUTLINE:
        return [new GlowFilter(s, a, 2 + 2 * a, 2 + 2 * a, 2 + 5 * a, 1, false, true)];
      case FurniHighlightType.SOFT_GLOW:
        return [new GlowFilter(s, 0.75 * a, 6 + 6 * a, 6 + 6 * a, 1.5 + 1.5 * a, 1, false, true)];
      case FurniHighlightType.DARKEN:
        return [this.createDarkenFilter(a)];
      case FurniHighlightType.COLOR_TINT:
        return [this.createColorTintFilter(s, a * (s === 0 ? 1 : 1.35))];
      case FurniHighlightType.BRIGHTEN:
        return [this.createBrightenFilter(a)];
      case FurniHighlightType.GLOW_WITH_OUTLINE:
        return [
          new GlowFilter(s, 0.55 * a, 14 + 10 * a, 14 + 10 * a, 1.5 + 1.5 * a, 1, false, true),
          new GlowFilter(16777215, 0.9 * a, 2, 2, 6 + 6 * a, 1, false, true),
        ];
      default:
        return null;
    }
  }
  static createColorTintFilter(e, t) {
    let r = ((e >> 16) & 255) / 255;
    let a = ((e >> 8) & 255) / 255;
    let s = (e & 255) / 255;
    let o = 0.65 * t;
    let d = o * 0.05;
    let c = 35 * t;
    return new FlashColorMatrixFilter([
      1 - o + o * r,
      d * a,
      d * s,
      0,
      r * c,
      d * r,
      1 - o + o * a,
      d * s,
      0,
      a * c,
      d * r,
      d * a,
      1 - o + o * s,
      0,
      s * c,
      0,
      0,
      0,
      1,
      0,
    ]);
  }
  static createDarkenFilter(e) {
    let t = 1 - 0.65 * e;
    return new FlashColorMatrixFilter([t, 0, 0, 0, 0, 0, t, 0, 0, 0, 0, 0, t, 0, 0, 0, 0, 0, 1, 0]);
  }
  static createBrightenFilter(e) {
    let t = 1 + 0.78 * e;
    let r = 36 * e;
    return new FlashColorMatrixFilter([t, 0, 0, 0, r, 0, t, 0, 0, r, 0, 0, t, 0, r, 0, 0, 0, 1, 0]);
  }
};
