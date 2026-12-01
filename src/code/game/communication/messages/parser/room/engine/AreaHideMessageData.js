var AreaHideMessageData = class {
  static {
    __name(this, "AreaHideMessageData");
  }
  _furniId;
  _on;
  _rootX;
  _rootY;
  _width;
  _length;
  _invert;
  constructor(e) {
    this._furniId = e.readInteger();
    this._on = e.readBoolean();
    this._rootX = e.readInteger();
    this._rootY = e.readInteger();
    this._width = e.readInteger();
    this._length = e.readInteger();
    this._invert = e.readBoolean();
  }
  get furniId() {
    return this._furniId;
  }
  get on() {
    return this._on;
  }
  get rootX() {
    return this._rootX;
  }
  get rootY() {
    return this._rootY;
  }
  get width() {
    return this._width;
  }
  get length() {
    return this._length;
  }
  get invert() {
    return this._invert;
  }
};
