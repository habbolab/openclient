var Direction8 = class Direction8 {
  constructor(direction, stringValue, unitVectorXcomponent, unitVectorYcomponent) {
    this._direction = direction;
    this._stringValue = stringValue;
    this._unitVectorXcomponent = unitVectorXcomponent;
    this._unitVectorYcomponent = unitVectorYcomponent;
    Direction8.ALL_DIRECTIONS[direction] = this;
  }
  static {
    __name(this, "Direction8");
  }
  static ALL_DIRECTIONS = [];
  static N = new Direction8(0, "N", 0, -1);
  static NE = new Direction8(1, "NE", 1, -1);
  static E = new Direction8(2, "E", 1, 0);
  static SE = new Direction8(3, "SE", 1, 1);
  static S = new Direction8(4, "S", 0, 1);
  static SW = new Direction8(5, "SW", -1, 1);
  static W = new Direction8(6, "W", -1, 0);
  static NW = new Direction8(7, "NW", -1, -1);
  static DIRECTION_FRONT = Direction8.S;
  static FRONT_LEFT = Direction8.SW;
  static componentToAngleArray = [
    0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6, 6, 7, 7, 7, 7, 8, 8, 8, 8, 8,
    9, 9, 9, 9, 10, 10, 10, 10, 10, 11, 11, 11, 11, 12, 12, 12, 12, 12, 13, 13, 13, 13, 13, 14, 14, 14, 14, 15, 15, 15,
    15, 15, 16, 16, 16, 16, 16, 17, 17, 17, 17, 17, 18, 18, 18, 18, 18, 19, 19, 19, 19, 19, 20, 20, 20, 20, 20, 21, 21,
    21, 21, 21, 22, 22, 22, 22, 22, 23, 23, 23, 23, 23, 24, 24, 24, 24, 24, 24, 25, 25, 25, 25, 25, 26, 26, 26, 26, 26,
    26, 27, 27, 27, 27, 27, 28, 28, 28, 28, 28, 28, 29, 29, 29, 29, 29, 29, 30, 30, 30, 30, 30, 30, 31, 31, 31, 31, 31,
    31, 32, 32, 32, 32, 32, 32, 33, 33, 33, 33, 33, 33, 34, 34, 34, 34, 34, 34, 34, 35, 35, 35, 35, 35, 35, 36, 36, 36,
    36, 36, 36, 36, 37, 37, 37, 37, 37, 37, 37, 38, 38, 38, 38, 38, 38, 38, 39, 39, 39, 39, 39, 39, 39, 39, 40, 40, 40,
    40, 40, 40, 40, 41, 41, 41, 41, 41, 41, 41, 41, 42, 42, 42, 42, 42, 42, 42, 42, 43, 43, 43, 43, 43, 43, 43, 43, 44,
    44, 44, 44, 44, 44, 44, 44, 44, 45, 45, 45, 45, 45,
  ];
  intValue() {
    return this._direction;
  }
  static getDirection8(e) {
    return e < 0 || e > 7 ? null : Direction8.ALL_DIRECTIONS[e];
  }
  oppositeDirection() {
    return this.rotateDirection(4);
  }
  rotateDirection45Degrees(e) {
    return this.rotateDirection(e ? 1 : -1);
  }
  rotateDirection90Degrees(e) {
    return this.rotateDirection(e ? 2 : -2);
  }
  isDiagonal() {
    return this._direction % 2 === 0;
  }
  hashCode() {
    return this._direction;
  }
  rotateDirection(e) {
    let t = Direction8.validateDirection8Value(this._direction + e);
    return Direction8.ALL_DIRECTIONS[t];
  }
  toString() {
    return `${this._stringValue}(${String(this._direction)})`;
  }
  static validateDirection8Value(e) {
    return e & 7;
  }
  directionString() {
    return this._stringValue;
  }
  getUnitVectorXcomponent() {
    return this._unitVectorXcomponent;
  }
  getUnitVectorYcomponent() {
    return this._unitVectorYcomponent;
  }
  static compatibleCalculateDirectionTo(e, t, r, a) {
    let s = r - e;
    let o = a - t;
    return s === 0 && o < 0
      ? Direction8.N
      : s === 0 && o > 0
        ? Direction8.S
        : s > 0 && o < 0
          ? Direction8.NE
          : s > 0 && o === 0
            ? Direction8.E
            : s > 0 && o > 0
              ? Direction8.SE
              : s < 0 && o < 0
                ? Direction8.NW
                : s < 0 && o === 0
                  ? Direction8.W
                  : s < 0 && o > 0
                    ? Direction8.SW
                    : null;
  }
  static validateDirection360Value(e) {
    if (e > 359) {
      e %= 360;
    } else {
      if (e < 0) {
        e = 360 + (e % 360);
      }
    }
    return e;
  }
  static getAngleFromComponents(e, t) {
    let r;
    return Math.abs(e) <= Math.abs(t)
      ? (t === 0 && (t = 1),
        (e *= 256),
        (r = JavaMathUtil.javaDiv(e / t)),
        r < 0 && (r = -r),
        r > 255 && (r = 255),
        t < 0
          ? e > 0
            ? Direction8.componentToAngleArray[r]
            : 360 - Direction8.componentToAngleArray[r]
          : e > 0
            ? 180 - Direction8.componentToAngleArray[r]
            : 180 + Direction8.componentToAngleArray[r])
      : (e === 0 && (e = 1),
        (t *= 256),
        (r = JavaMathUtil.javaDiv(t / e)),
        r < 0 && (r = -r),
        r > 255 && (r = 255),
        t < 0
          ? e > 0
            ? 90 - Direction8.componentToAngleArray[r]
            : 270 + Direction8.componentToAngleArray[r]
          : e > 0
            ? 90 + Direction8.componentToAngleArray[r]
            : 270 - Direction8.componentToAngleArray[r]);
  }
};
