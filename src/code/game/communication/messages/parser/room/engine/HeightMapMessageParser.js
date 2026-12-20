var HeightMapMessageParser = class HeightMapMessageParser {
  static {
    __name(this, "HeightMapMessageParser");
  }
  _stackingBlockedMask = 16384;
  _tileHeightMask = 16383;
  _data = null;
  _width = 0;
  _height = 0;
  static decodeTileHeight(e, t) {
    return e === -1 ? -1 : (e & t) / 256;
  }
  static decodeIsStackingBlocked(e, t) {
    return !!(e & t);
  }
  static decodeIsRoomTile(e) {
    return e !== -1;
  }
  get width() {
    return this._width;
  }
  get height() {
    return this._height;
  }
  set stackingBlockedMaskBit(e) {
    this._stackingBlockedMask = 1 << e;
    this._tileHeightMask = this._stackingBlockedMask - 1;
  }
  decodeTileHeight(e) {
    return HeightMapMessageParser.decodeTileHeight(e, this._tileHeightMask);
  }
  decodeIsStackingBlocked(e) {
    return HeightMapMessageParser.decodeIsStackingBlocked(e, this._stackingBlockedMask);
  }
  getTileHeight(e, t) {
    return e < 0 || e >= this._width || t < 0 || t >= this._height || !this._data
      ? -1
      : this.decodeTileHeight(this._data[t * this._width + e] ?? -1);
  }
  getStackingBlocked(e, t) {
    return e < 0 || e >= this._width || t < 0 || t >= this._height || !this._data
      ? true
      : this.decodeIsStackingBlocked(this._data[t * this._width + e] ?? -1);
  }
  isRoomTile(e, t) {
    return e < 0 || e >= this._width || t < 0 || t >= this._height || !this._data
      ? false
      : HeightMapMessageParser.decodeIsRoomTile(this._data[t * this._width + e] ?? -1);
  }
  flush() {
    this._data = null;
    this._width = 0;
    this._height = 0;
    return true;
  }
  parse(wrapper) {
    if (!wrapper) return false;
    this._width = wrapper.readInteger();
    let t = wrapper.readInteger();
    this._height = t / this._width;
    this._data = new Array(t);
    for (let i = 0; i < t; i++) this._data[i] = wrapper.readShort();
    return true;
  }
};
