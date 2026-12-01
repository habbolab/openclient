var FlashDropShadowFilter = class FlashDropShadowFilter {
  constructor(e = 4, t = 45, r = 0, a = 1, s = 4, o = 4, d = 1, c = 1, f = false, l = false, b = false) {
    this.distance = e;
    this.angle = t;
    this.color = r;
    this.alpha = a;
    this.blurX = s;
    this.blurY = o;
    this.strength = d;
    this.quality = c;
    this.inner = f;
    this.knockout = l;
    this.hideObject = b;
  }
  static {
    __name(this, "DropShadowFilter");
  }
  clone() {
    return new FlashDropShadowFilter(
      this.distance,
      this.angle,
      this.color,
      this.alpha,
      this.blurX,
      this.blurY,
      this.strength,
      this.quality,
      this.inner,
      this.knockout,
      this.hideObject,
    );
  }
};
