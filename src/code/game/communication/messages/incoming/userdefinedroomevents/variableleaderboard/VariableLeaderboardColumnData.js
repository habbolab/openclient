var VariableLeaderboardColumnData = class VariableLeaderboardColumnData {
  static {
    __name(this, "VariableLeaderboardColumnData");
  }
  static WIDTH_SMALL = 0;
  static WIDTH_MEDIUM = 1;
  static WIDTH_LARGE = 2;
  static WIDTH_XL = 3;
  static PIXEL_WIDTH_SMALL = 70;
  static PIXEL_WIDTH_MEDIUM = 90;
  static PIXEL_WIDTH_LARGE = 120;
  static PIXEL_WIDTH_XL = 170;
  _type;
  _label;
  _width;
  constructor(type, label, width) {
    this._type = type | 0;
    this._label = label;
    this._width = width | 0;
  }
  get type() {
    return this._type;
  }
  get label() {
    return this._label;
  }
  get width() {
    return this._width;
  }
  get pixelWidth() {
    switch (this._width) {
      case VariableLeaderboardColumnData.WIDTH_MEDIUM:
        return VariableLeaderboardColumnData.PIXEL_WIDTH_MEDIUM;
      case VariableLeaderboardColumnData.WIDTH_LARGE:
        return VariableLeaderboardColumnData.PIXEL_WIDTH_LARGE;
      case VariableLeaderboardColumnData.WIDTH_XL:
        return VariableLeaderboardColumnData.PIXEL_WIDTH_XL;
      case VariableLeaderboardColumnData.WIDTH_SMALL:
      default:
        return VariableLeaderboardColumnData.PIXEL_WIDTH_SMALL;
    }
  }
  static isValidWidth(width) {
    width |= 0;
    return (
      width === VariableLeaderboardColumnData.WIDTH_SMALL ||
      width === VariableLeaderboardColumnData.WIDTH_MEDIUM ||
      width === VariableLeaderboardColumnData.WIDTH_LARGE ||
      width === VariableLeaderboardColumnData.WIDTH_XL
    );
  }
  static defaultWidth(type) {
    switch (type | 0) {
      case VariableLeaderboardColumnType.USERNAME:
        return VariableLeaderboardColumnData.WIDTH_XL;
      case VariableLeaderboardColumnType.TEXT_CONNECTION:
        return VariableLeaderboardColumnData.WIDTH_LARGE;
      case VariableLeaderboardColumnType.LAST_UPDATE:
      case VariableLeaderboardColumnType.CREATION:
        return VariableLeaderboardColumnData.WIDTH_MEDIUM;
      case VariableLeaderboardColumnType.VALUE:
      case VariableLeaderboardColumnType.LEVEL:
      default:
        return VariableLeaderboardColumnData.WIDTH_SMALL;
    }
  }
};
