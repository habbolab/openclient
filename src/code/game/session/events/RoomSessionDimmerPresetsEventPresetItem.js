var RoomSessionDimmerPresetsEventPresetItem = class {
  constructor(e, type, color, light, dimmerLighting) {
    this._id = e;
    this._type = type;
    this._color = color;
    this._light = light;
    this.dimmerLighting = dimmerLighting;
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
