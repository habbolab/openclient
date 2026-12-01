var FlashMatrix = class FlashMatrix {
  constructor(e = 1, t = 0, r = 0, a = 1, s = 0, o = 0) {
    this.a = e;
    this.b = t;
    this.c = r;
    this.d = a;
    this.tx = s;
    this.ty = o;
  }
  static {
    __name(this, "Matrix");
  }
  static GRADIENT_BOX_SIZE = 1638.4;
  identity() {
    this.a = 1;
    this.b = 0;
    this.c = 0;
    this.d = 1;
    this.tx = 0;
    this.ty = 0;
  }
  createGradientBox(e, t, r = 0, a = 0, s = 0) {
    let o = e / FlashMatrix.GRADIENT_BOX_SIZE;
    let d = t / FlashMatrix.GRADIENT_BOX_SIZE;
    let c = Math.cos(r);
    let f = Math.sin(r);
    this.a = c * o;
    this.b = r === 0 ? 0 : f * d;
    this.c = r === 0 ? 0 : -f * o;
    this.d = c * d;
    this.tx = a + e / 2;
    this.ty = s + t / 2;
  }
  scale(e, t) {
    this.a *= e;
    this.d *= t;
  }
  rotate(e) {
    let t = Math.cos(e);
    let r = Math.sin(e);
    let { a, b: s, c: o, d, tx: c, ty: f } = this;
    this.a = a * t - s * r;
    this.b = a * r + s * t;
    this.c = o * t - d * r;
    this.d = o * r + d * t;
    this.tx = c * t - f * r;
    this.ty = c * r + f * t;
  }
  translate(e, t) {
    this.tx += e;
    this.ty += t;
  }
};
