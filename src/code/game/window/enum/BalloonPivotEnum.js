var BalloonPivotEnum = class BalloonPivotEnum {
  static {
    __name(this, "BalloonPivotEnum");
  }
  static UP_LEFT = "up, left";
  static UP_CENTER = "up, center";
  static UP_RIGHT = "up, right";
  static DOWN_LEFT = "down, left";
  static DOWN_CENTER = "down, center";
  static DOWN_RIGHT = "down, right";
  static LEFT_TOP = "left, top";
  static LEFT_MIDDLE = "left, middle";
  static LEFT_BOTTOM = "left, bottom";
  static RIGHT_TOP = "right, top";
  static RIGHT_MIDDLE = "right, middle";
  static RIGHT_BOTTOM = "right, bottom";
  static ALL = [
    BalloonPivotEnum.UP_LEFT,
    BalloonPivotEnum.UP_CENTER,
    BalloonPivotEnum.UP_RIGHT,
    BalloonPivotEnum.DOWN_LEFT,
    BalloonPivotEnum.DOWN_CENTER,
    BalloonPivotEnum.DOWN_RIGHT,
    BalloonPivotEnum.LEFT_TOP,
    BalloonPivotEnum.LEFT_MIDDLE,
    BalloonPivotEnum.LEFT_BOTTOM,
    BalloonPivotEnum.RIGHT_TOP,
    BalloonPivotEnum.RIGHT_MIDDLE,
    BalloonPivotEnum.RIGHT_BOTTOM,
  ];
  static UP = "up";
  static DOWN = "down";
  static LEFT = "left";
  static RIGHT = "right";
  static MINIMUM = "minimum";
  static MIDDLE = "middle";
  static MAXIMUM = "maximum";
  static directionFromPivot(pivot) {
    return pivot.substring(0, pivot.indexOf(","));
  }
  static positionFromPivot(pivot) {
    switch (pivot) {
      case BalloonPivotEnum.UP_LEFT:
      case BalloonPivotEnum.DOWN_LEFT:
      case BalloonPivotEnum.LEFT_TOP:
      case BalloonPivotEnum.RIGHT_TOP:
        return BalloonPivotEnum.MINIMUM;
      case BalloonPivotEnum.UP_RIGHT:
      case BalloonPivotEnum.DOWN_RIGHT:
      case BalloonPivotEnum.LEFT_BOTTOM:
      case BalloonPivotEnum.RIGHT_BOTTOM:
        return BalloonPivotEnum.MAXIMUM;
      default:
        return BalloonPivotEnum.MIDDLE;
    }
  }
};
