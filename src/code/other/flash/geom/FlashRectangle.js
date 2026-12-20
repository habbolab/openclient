var FlashRectangle = class FlashRectangle {
  constructor(x = 0, y = 0, width = 0, height = 0) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
  }
  static {
    __name(this, "Rectangle");
  }
  get left() {
    return this.x;
  }
  set left(value) {
    this.width += this.x - value;
    this.x = value;
  }
  get top() {
    return this.y;
  }
  set top(value) {
    this.height += this.y - value;
    this.y = value;
  }
  get right() {
    return this.x + this.width;
  }
  set right(value) {
    this.width = value - this.x;
  }
  get bottom() {
    return this.y + this.height;
  }
  set bottom(value) {
    this.height = value - this.y;
  }
  get topLeft() {
    return new FlashPoint(this.left, this.top);
  }
  set topLeft(point) {
    this.x = point.x;
    this.y = point.y;
  }
  clone() {
    return new FlashRectangle(this.x, this.y, this.width, this.height);
  }
  equals(other) {
    return this.x === other.x && this.y === other.y && this.width === other.width && this.height === other.height;
  }
  contains(x, y) {
    return x >= this.left && x < this.right && y >= this.top && y < this.bottom;
  }
  containsPoint(point) {
    return this.contains(point.x, point.y);
  }
  offset(deltaX, deltaY) {
    this.x += deltaX;
    this.y += deltaY;
  }
  inflate(deltaX, deltaY) {
    this.x -= deltaX;
    this.y -= deltaY;
    this.width += deltaX * 2;
    this.height += deltaY * 2;
  }
  intersection(other) {
    let left = Math.max(this.left, other.left);
    let top = Math.max(this.top, other.top);
    let right = Math.min(this.right, other.right);
    let bottom = Math.min(this.bottom, other.bottom);
    return right <= left || bottom <= top
      ? new FlashRectangle()
      : new FlashRectangle(left, top, right - left, bottom - top);
  }
  union(other) {
    if (this.isEmpty()) return other.clone();
    if (other.isEmpty()) return this.clone();
    let left = Math.min(this.left, other.left);
    let top = Math.min(this.top, other.top);
    let right = Math.max(this.right, other.right);
    let bottom = Math.max(this.bottom, other.bottom);
    return new FlashRectangle(left, top, right - left, bottom - top);
  }
  intersects(other) {
    return !(
      this.right <= other.left ||
      this.left >= other.right ||
      this.bottom <= other.top ||
      this.top >= other.bottom
    );
  }
  isEmpty() {
    return this.width <= 0 || this.height <= 0;
  }
};
