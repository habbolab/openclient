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
  parse(wrapper) {
    if (!wrapper) return false;
    let t = wrapper.readBoolean();
    this._fixedWallsHeight = wrapper.readInteger();
    this._text = wrapper.readString();
    let r = this._text.split("\r");
    let a = r.length;
    if (a > 0 && r[a - 1] === "") {
      a--;
    }
    let s = 0;
    for (let i = 0; i < a; i++) s = Math.max(s, r[i]?.length ?? 0);
    this._heightMap = [];
    for (let i = 0; i < a; i++) {
      let c = [];
      for (let j = 0; j < s; j++) c.push(RoomPlaneParser.TILE_BLOCKED);
      this._heightMap.push(c);
    }
    this._width = s;
    this._height = a;
    for (let i = 0; i < a; i++) {
      let c = r[i] ?? "";
      let f = this._heightMap[i];
      if (f)
        for (let j = 0; j < c.length; j++) {
          let b = c.charAt(j);
          if (b !== "x" && b !== "X") {
            let _ = Number.parseInt(b, 36);
            f[j] = Number.isNaN(_) ? 0 : _;
          } else f[j] = RoomPlaneParser.TILE_BLOCKED;
        }
    }
    this._scale = t ? 32 : 64;
    this._areaHideData = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._areaHideData.push(new AreaHideMessageData(wrapper));
    this._cameraInitX = wrapper.readInteger();
    this._cameraInitY = wrapper.readInteger();
    this._cameraInitZ = wrapper.readFloat();
    return true;
  }
};
