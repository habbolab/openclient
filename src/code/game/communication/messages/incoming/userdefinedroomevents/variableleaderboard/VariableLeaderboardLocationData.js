var VariableLeaderboardLocationData = class {
  static {
    __name(this, "VariableLeaderboardLocationData");
  }
  _tileX;
  _tileY;
  _offsetX;
  _altitude;
  constructor(tileX, tileY, offsetX, altitude) {
    this._tileX = tileX | 0;
    this._tileY = tileY | 0;
    this._offsetX = offsetX | 0;
    this._altitude = altitude | 0;
  }
  get tileX() {
    return this._tileX;
  }
  get tileY() {
    return this._tileY;
  }
  get offsetX() {
    return this._offsetX;
  }
  get altitude() {
    return this._altitude;
  }
};
