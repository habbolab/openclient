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
  constructor(id) {
    this._id = id;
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
  set type(type) {
    if (!this._readOnly) {
      this._type = type;
    }
  }
  get color() {
    return this._color;
  }
  set color(color) {
    if (!this._readOnly) {
      this._color = color;
    }
  }
  get dimmerLighting() {
    return this._lighting;
  }
  set dimmerLighting(lighting) {
    if (!this._readOnly) {
      this._lighting = lighting;
    }
  }
  get light() {
    return this._light;
  }
  set light(light) {
    if (!this._readOnly) {
      this._light = light;
    }
  }
};
