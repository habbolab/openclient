var HeightMapMessageParser = class HeightMapMessageParser {
  static {
    __name(this, "HeightMapMessageParser");
  }
  _stackingBlockedMask = 16384;
  _tileHeightMask = 16383;
  _data = null;
  _width = 0;
  _height = 0;
  static decodeTileHeight(value, tileHeightMask) {
    return value === -1 ? -1 : (value & tileHeightMask) / 256;
  }
  static decodeIsStackingBlocked(value, stackingBlockedMask) {
    return !!(value & stackingBlockedMask);
  }
  static decodeIsRoomTile(value) {
    return value !== -1;
  }
  get width() {
    return this._width;
  }
  get height() {
    return this._height;
  }
  set stackingBlockedMaskBit(bit) {
    this._stackingBlockedMask = 1 << bit;
    this._tileHeightMask = this._stackingBlockedMask - 1;
  }
  decodeTileHeight(value) {
    return HeightMapMessageParser.decodeTileHeight(value, this._tileHeightMask);
  }
  decodeIsStackingBlocked(value) {
    return HeightMapMessageParser.decodeIsStackingBlocked(value, this._stackingBlockedMask);
  }
  getTileHeight(x, y) {
    return x < 0 || x >= this._width || y < 0 || y >= this._height || !this._data
      ? -1
      : this.decodeTileHeight(this._data[y * this._width + x] ?? -1);
  }
  getStackingBlocked(x, y) {
    return x < 0 || x >= this._width || y < 0 || y >= this._height || !this._data
      ? true
      : this.decodeIsStackingBlocked(this._data[y * this._width + x] ?? -1);
  }
  isRoomTile(x, y) {
    return x < 0 || x >= this._width || y < 0 || y >= this._height || !this._data
      ? false
      : HeightMapMessageParser.decodeIsRoomTile(this._data[y * this._width + x] ?? -1);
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
    let tileCount = wrapper.readInteger();
    this._height = tileCount / this._width;
    this._data = new Array(tileCount);
    for (let i = 0; i < tileCount; i++) this._data[i] = wrapper.readShort();
    return true;
  }
};
