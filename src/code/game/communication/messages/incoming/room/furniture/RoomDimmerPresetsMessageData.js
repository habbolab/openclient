var RoomDimmerPresetsMessageData = class {
  static {
    __name(this, "RoomDimmerPresetsMessageData");
  }
  _id;
  _type = 0;
  _color = 0;
  _light = 0;
  _lighting = false;
  _readOnly = false;
  constructor(e) {
    this._id = e;
  }
  setReadOnly() {
    this._readOnly = true;
  }
  get id() {
    return this._id;
  }
  get type() {
    return this._type;
  }
  set type(e) {
    if (!this._readOnly) {
      this._type = e;
    }
  }
  get color() {
    return this._color;
  }
  set color(e) {
    if (!this._readOnly) {
      this._color = e;
    }
  }
  get dimmerLighting() {
    return this._lighting;
  }
  set dimmerLighting(e) {
    if (!this._readOnly) {
      this._lighting = e;
    }
  }
  get light() {
    return this._light;
  }
  set light(e) {
    if (!this._readOnly) {
      this._light = e;
    }
  }
};
