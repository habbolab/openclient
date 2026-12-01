var GlowFilter = class {
  constructor(e = 16711680, t = 1, r = 6, a = 6, s = 2, o = 1, d = false, c = false) {
    this.color = e;
    this.alpha = t;
    this.blurX = r;
    this.blurY = a;
    this.strength = s;
    this.quality = o;
    this.inner = d;
    this.knockout = c;
  }
  static {
    __name(this, "GlowFilter");
  }
};
