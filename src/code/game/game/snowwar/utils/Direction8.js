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
  static getDirection8(directionValue) {
    return directionValue < 0 || directionValue > 7 ? null : Direction8.ALL_DIRECTIONS[directionValue];
  }
  oppositeDirection() {
    return this.rotateDirection(4);
  }
  rotateDirection45Degrees(clockwise) {
    return this.rotateDirection(clockwise ? 1 : -1);
  }
  rotateDirection90Degrees(clockwise) {
    return this.rotateDirection(clockwise ? 2 : -2);
  }
  isDiagonal() {
    return this._direction % 2 === 0;
  }
  hashCode() {
    return this._direction;
  }
  rotateDirection(steps) {
    let rotatedValue = Direction8.validateDirection8Value(this._direction + steps);
    return Direction8.ALL_DIRECTIONS[rotatedValue];
  }
  toString() {
    return `${this._stringValue}(${String(this._direction)})`;
  }
  static validateDirection8Value(directionValue) {
    return directionValue & 7;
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
  static compatibleCalculateDirectionTo(fromX, fromY, toX, toY) {
    let deltaX = toX - fromX;
    let deltaY = toY - fromY;
    return deltaX === 0 && deltaY < 0
      ? Direction8.N
      : deltaX === 0 && deltaY > 0
        ? Direction8.S
        : deltaX > 0 && deltaY < 0
          ? Direction8.NE
          : deltaX > 0 && deltaY === 0
            ? Direction8.E
            : deltaX > 0 && deltaY > 0
              ? Direction8.SE
              : deltaX < 0 && deltaY < 0
                ? Direction8.NW
                : deltaX < 0 && deltaY === 0
                  ? Direction8.W
                  : deltaX < 0 && deltaY > 0
                    ? Direction8.SW
                    : null;
  }
  static validateDirection360Value(direction360Value) {
    if (direction360Value > 359) {
      direction360Value %= 360;
    } else {
      if (direction360Value < 0) {
        direction360Value = 360 + (direction360Value % 360);
      }
    }
    return direction360Value;
  }
  static getAngleFromComponents(xComponent, yComponent) {
    let ratioIndex;
    return Math.abs(xComponent) <= Math.abs(yComponent)
      ? (yComponent === 0 && (yComponent = 1),
        (xComponent *= 256),
        (ratioIndex = JavaMathUtil.javaDiv(xComponent / yComponent)),
        ratioIndex < 0 && (ratioIndex = -ratioIndex),
        ratioIndex > 255 && (ratioIndex = 255),
        yComponent < 0
          ? xComponent > 0
            ? Direction8.componentToAngleArray[ratioIndex]
            : 360 - Direction8.componentToAngleArray[ratioIndex]
          : xComponent > 0
            ? 180 - Direction8.componentToAngleArray[ratioIndex]
            : 180 + Direction8.componentToAngleArray[ratioIndex])
      : (xComponent === 0 && (xComponent = 1),
        (yComponent *= 256),
        (ratioIndex = JavaMathUtil.javaDiv(yComponent / xComponent)),
        ratioIndex < 0 && (ratioIndex = -ratioIndex),
        ratioIndex > 255 && (ratioIndex = 255),
        yComponent < 0
          ? xComponent > 0
            ? 90 - Direction8.componentToAngleArray[ratioIndex]
            : 270 + Direction8.componentToAngleArray[ratioIndex]
          : xComponent > 0
            ? 90 + Direction8.componentToAngleArray[ratioIndex]
            : 270 - Direction8.componentToAngleArray[ratioIndex]);
  }
};
