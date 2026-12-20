var FlashRectangle = class FlashRectangle {
  constructor(e = 0, t = 0, width = 0, height = 0) {
    this.x = e;
    this.y = t;
    this.width = width;
    this.height = height;
  }
  static {
    __name(this, "Rectangle");
  }
  get left() {
    return this.x;
  }
  set left(e) {
    this.width += this.x - e;
    this.x = e;
  }
  get top() {
    return this.y;
  }
  set top(e) {
    this.height += this.y - e;
    this.y = e;
  }
  get right() {
    return this.x + this.width;
  }
  set right(e) {
    this.width = e - this.x;
  }
  get bottom() {
    return this.y + this.height;
  }
  set bottom(e) {
    this.height = e - this.y;
  }
  get topLeft() {
    return new FlashPoint(this.left, this.top);
  }
  set topLeft(e) {
    this.x = e.x;
    this.y = e.y;
  }
  clone() {
    return new FlashRectangle(this.x, this.y, this.width, this.height);
  }
  equals(e) {
    return this.x === e.x && this.y === e.y && this.width === e.width && this.height === e.height;
  }
  contains(e, t) {
    return e >= this.left && e < this.right && t >= this.top && t < this.bottom;
  }
  containsPoint(e) {
    return this.contains(e.x, e.y);
  }
  offset(e, t) {
    this.x += e;
    this.y += t;
  }
  inflate(e, t) {
    this.x -= e;
    this.y -= t;
    this.width += e * 2;
    this.height += t * 2;
  }
  intersection(e) {
    let t = Math.max(this.left, e.left);
    let r = Math.max(this.top, e.top);
    let a = Math.min(this.right, e.right);
    let s = Math.min(this.bottom, e.bottom);
    return a <= t || s <= r ? new FlashRectangle() : new FlashRectangle(t, r, a - t, s - r);
  }
  union(e) {
    if (this.isEmpty()) return e.clone();
    if (e.isEmpty()) return this.clone();
    let t = Math.min(this.left, e.left);
    let r = Math.min(this.top, e.top);
    let a = Math.max(this.right, e.right);
    let s = Math.max(this.bottom, e.bottom);
    return new FlashRectangle(t, r, a - t, s - r);
  }
  intersects(e) {
    return !(this.right <= e.left || this.left >= e.right || this.bottom <= e.top || this.top >= e.bottom);
  }
  isEmpty() {
    return this.width <= 0 || this.height <= 0;
  }
};
