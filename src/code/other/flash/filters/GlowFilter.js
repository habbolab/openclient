var GlowFilter = class {
  constructor(
    color = 16711680,
    alpha = 1,
    blurX = 6,
    blurY = 6,
    strength = 2,
    quality = 1,
    inner = false,
    knockout = false,
  ) {
    this.color = color;
    this.alpha = alpha;
    this.blurX = blurX;
    this.blurY = blurY;
    this.strength = strength;
    this.quality = quality;
    this.inner = inner;
    this.knockout = knockout;
  }
  static {
    __name(this, "GlowFilter");
  }
};
