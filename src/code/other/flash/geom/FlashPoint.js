var FlashPoint = class FlashPoint {
  constructor(e = 0, t = 0) {
    this.x = e;
    this.y = t;
  }
  static {
    __name(this, "Point");
  }
  static distance(e, t) {
    let r = e.x - t.x;
    let a = e.y - t.y;
    return Math.sqrt(r * r + a * a);
  }
  static interpolate(e, t, r) {
    return new FlashPoint(t.x + (e.x - t.x) * r, t.y + (e.y - t.y) * r);
  }
  clone() {
    return new FlashPoint(this.x, this.y);
  }
  add(e) {
    return new FlashPoint(this.x + e.x, this.y + e.y);
  }
  subtract(e) {
    return new FlashPoint(this.x - e.x, this.y - e.y);
  }
  offset(e, t) {
    this.x += e;
    this.y += t;
  }
};
