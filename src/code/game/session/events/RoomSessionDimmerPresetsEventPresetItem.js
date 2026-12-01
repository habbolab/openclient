var RoomSessionDimmerPresetsEventPresetItem = class {
  constructor(e, t, r, a, s) {
    this._id = e;
    this._type = t;
    this._color = r;
    this._light = a;
    this.dimmerLighting = s;
  }
  static {
    __name(this, "RoomSessionDimmerPresetsEventPresetItem");
  }
  get id() {
    return this._id;
  }
  get type() {
    return this._type;
  }
  get color() {
    return this._color;
  }
  get light() {
    return this._light;
  }
};
