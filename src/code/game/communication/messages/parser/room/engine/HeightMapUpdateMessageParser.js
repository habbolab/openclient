var HeightMapUpdateMessageParser = class {
  static {
    __name(this, "HeightMapUpdateMessageParser");
  }
  _data = null;
  _count = 0;
  _x = 0;
  _y = 0;
  _value = 0;
  _stackingBlockedMask = 16384;
  _tileHeightMask = 16383;
  set stackingBlockedMaskBit(bit) {
    this._stackingBlockedMask = 1 << bit;
    this._tileHeightMask = this._stackingBlockedMask - 1;
  }
  get x() {
    return this._x;
  }
  get y() {
    return this._y;
  }
  get tileHeight() {
    return HeightMapMessageParser.decodeTileHeight(this._value, this._tileHeightMask);
  }
  get isStackingBlocked() {
    return HeightMapMessageParser.decodeIsStackingBlocked(this._value, this._stackingBlockedMask);
  }
  get isRoomTile() {
    return HeightMapMessageParser.decodeIsRoomTile(this._value);
  }
  next() {
    return !this._data || this._count === 0
      ? false
      : (this._count--,
        (this._x = this._data.readByte()),
        (this._y = this._data.readByte()),
        (this._value = this._data.readShort()),
        true);
  }
  flush() {
    this._count = 0;
    this._data = null;
    return true;
  }
  parse(data) {
    return data ? ((this._data = data), (this._count = data.readByte()), true) : false;
  }
};
