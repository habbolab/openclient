var RoomEntryTileMessageParser = class {
  static {
    __name(this, "RoomEntryTileMessageParser");
  }
  _x = 0;
  _y = 0;
  _dir = 0;
  get x() {
    return this._x;
  }
  get y() {
    return this._y;
  }
  get dir() {
    return this._dir;
  }
  flush() {
    this._x = 0;
    this._y = 0;
    this._dir = 0;
    return true;
  }
  parse(wrapper) {
    this._x = wrapper.readInteger();
    this._y = wrapper.readInteger();
    this._dir = wrapper.readInteger();
    return true;
  }
};
