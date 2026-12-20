var PivotPoint = class PivotPoint {
  static {
    __name(this, "PivotPoint");
  }
  static BOTTOM_CENTER = 7;
  static BOTTOM_LEFT = 6;
  static BOTTOM_RIGHT = 8;
  static CENTER = 4;
  static CENTER_LEFT = 3;
  static CENTER_RIGHT = 5;
  static PIVOT_NAMES = [
    "top left",
    "top center",
    "top right",
    "center left",
    "center",
    "center right",
    "bottom left",
    "bottom center",
    "bottom right",
  ];
  static TOP_CENTER = 1;
  static TOP_LEFT = 0;
  static TOP_RIGHT = 2;
  static pivotFromName(name) {
    return PivotPoint.PIVOT_NAMES.indexOf(name);
  }
};
