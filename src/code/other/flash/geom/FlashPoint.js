var FlashPoint = class FlashPoint {
  constructor(x = 0, y = 0) {
    this.x = x;
    this.y = y;
  }
  static {
    __name(this, "Point");
  }
  static distance(point1, point2) {
    let deltaX = point1.x - point2.x;
    let deltaY = point1.y - point2.y;
    return Math.sqrt(deltaX * deltaX + deltaY * deltaY);
  }
  static interpolate(point1, point2, fraction) {
    return new FlashPoint(point2.x + (point1.x - point2.x) * fraction, point2.y + (point1.y - point2.y) * fraction);
  }
  clone() {
    return new FlashPoint(this.x, this.y);
  }
  add(other) {
    return new FlashPoint(this.x + other.x, this.y + other.y);
  }
  subtract(other) {
    return new FlashPoint(this.x - other.x, this.y - other.y);
  }
  offset(deltaX, deltaY) {
    this.x += deltaX;
    this.y += deltaY;
  }
};
