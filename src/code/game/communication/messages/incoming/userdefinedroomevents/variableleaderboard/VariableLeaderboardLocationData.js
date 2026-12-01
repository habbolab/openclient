var VariableLeaderboardLocationData = class {
  static {
    __name(this, "VariableLeaderboardLocationData");
  }
  _tileX;
  _tileY;
  _offsetX;
  _altitude;
  constructor(e, t, r, a) {
    this._tileX = e | 0;
    this._tileY = t | 0;
    this._offsetX = r | 0;
    this._altitude = a | 0;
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
