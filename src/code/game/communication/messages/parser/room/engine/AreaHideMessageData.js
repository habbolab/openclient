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
  constructor(wrapper) {
    this._furniId = wrapper.readInteger();
    this._on = wrapper.readBoolean();
    this._rootX = wrapper.readInteger();
    this._rootY = wrapper.readInteger();
    this._width = wrapper.readInteger();
    this._length = wrapper.readInteger();
    this._invert = wrapper.readBoolean();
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
