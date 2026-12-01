var FloorHeightMapMessageParser = class {
  static {
    __name(this, "FloorHeightMapMessageParser");
  }
  _text = "";
  _heightMap = [];
  _width = 0;
  _height = 0;
  _scale = 0;
  _fixedWallsHeight = -1;
  _areaHideData = null;
  _cameraInitX = 0;
  _cameraInitY = 0;
  _cameraInitZ = 0;
  get width() {
    return this._width;
  }
  get height() {
    return this._height;
  }
  get fixedWallsHeight() {
    return this._fixedWallsHeight;
  }
  get scale() {
    return this._scale;
  }
  get areaHideData() {
    return this._areaHideData;
  }
  get cameraInitX() {
    return this._cameraInitX;
  }
  get cameraInitY() {
    return this._cameraInitY;
  }
  get cameraInitZ() {
    return this._cameraInitZ;
  }
  get text() {
    return this._text;
  }
  getTileHeight(e, t) {
    return e < 0 || e >= this.width || t < 0 || t >= this.height
      ? RoomPlaneParser.TILE_BLOCKED
      : (this._heightMap[t]?.[e] ?? RoomPlaneParser.TILE_BLOCKED);
  }
  flush() {
    this._heightMap = [];
    this._width = 0;
    this._height = 0;
    this._text = "";
    this._fixedWallsHeight = -1;
    this._areaHideData = null;
    return true;
  }
  parse(e) {
    if (!e) return false;
    let t = e.readBoolean();
    this._fixedWallsHeight = e.readInteger();
    this._text = e.readString();
    let r = this._text.split("\r");
    let a = r.length;
    if (a > 0 && r[a - 1] === "") {
      a--;
    }
    let s = 0;
    for (let d = 0; d < a; d++) s = Math.max(s, r[d]?.length ?? 0);
    this._heightMap = [];
    for (let d = 0; d < a; d++) {
      let c = [];
      for (let f = 0; f < s; f++) c.push(RoomPlaneParser.TILE_BLOCKED);
      this._heightMap.push(c);
    }
    this._width = s;
    this._height = a;
    for (let d = 0; d < a; d++) {
      let c = r[d] ?? "";
      let f = this._heightMap[d];
      if (f)
        for (let l = 0; l < c.length; l++) {
          let b = c.charAt(l);
          if (b !== "x" && b !== "X") {
            let _ = Number.parseInt(b, 36);
            f[l] = Number.isNaN(_) ? 0 : _;
          } else f[l] = RoomPlaneParser.TILE_BLOCKED;
        }
    }
    this._scale = t ? 32 : 64;
    this._areaHideData = [];
    let o = e.readInteger();
    for (let d = 0; d < o; d++) this._areaHideData.push(new AreaHideMessageData(e));
    this._cameraInitX = e.readInteger();
    this._cameraInitY = e.readInteger();
    this._cameraInitZ = e.readFloat();
    return true;
  }
};
