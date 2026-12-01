var FurniStackingHeightMap = class {
  static {
    __name(this, "FurniStackingHeightMap");
  }
  _heightMap;
  _stackingBlocked;
  _isRoomTile;
  _width = 0;
  _height = 0;
  constructor(e, t) {
    this._width = e;
    this._height = t;
    this._heightMap = new Array(e * t).fill(0);
    this._stackingBlocked = new Array(e * t).fill(false);
    this._isRoomTile = new Array(e * t).fill(false);
  }
  get width() {
    return this._width;
  }
  get height() {
    return this._height;
  }
  dispose() {
    this._heightMap = [];
    this._stackingBlocked = [];
    this._isRoomTile = [];
    this._width = 0;
    this._height = 0;
  }
  validPosition(e, t) {
    return e >= 0 && e < this._width && t >= 0 && t < this._height;
  }
  getTileHeight(e, t) {
    return this.validPosition(e, t) ? this._heightMap[t * this._width + e] : 0;
  }
  setTileHeight(e, t, r) {
    if (this.validPosition(e, t)) {
      this._heightMap[t * this._width + e] = r;
    }
  }
  setStackingBlocked(e, t, r) {
    if (this.validPosition(e, t)) {
      this._stackingBlocked[t * this._width + e] = r;
    }
  }
  setIsRoomTile(e, t, r) {
    if (this.validPosition(e, t)) {
      this._isRoomTile[t * this._width + e] = r;
    }
  }
  validateLocation(e, t, r, a, s, o, d, c, f, l = -1) {
    if (!this.validPosition(e, t) || !this.validPosition(e + r - 1, t + a - 1)) return false;
    if (s < 0 || s >= this._width) {
      s = 0;
    }
    if (o < 0 || o >= this._height) {
      o = 0;
    }
    d = Math.min(d, this._width - s);
    c = Math.min(c, this._height - o);
    if (l === -1) {
      l = this.getTileHeight(e, t);
    }
    for (let b = t; b < t + a; b++)
      for (let _ = e; _ < e + r; _++)
        if (_ < s || _ >= s + d || b < o || b >= o + c) {
          let u = b * this._width + _;
          if (f) {
            if (!this._isRoomTile[u]) return false;
          } else if (this._stackingBlocked[u] || !this._isRoomTile[u] || Math.abs(this._heightMap[u] - l) > 0.01)
            return false;
        }
    return true;
  }
};
