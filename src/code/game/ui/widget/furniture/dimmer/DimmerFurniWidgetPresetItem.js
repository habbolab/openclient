var DimmerFurniWidgetPresetItem = class {
  constructor(id, type, color, light, dimmerLighting) {
    this._id = id;
    this._type = type;
    this._color = color;
    this._light = light;
    this.dimmerLighting = dimmerLighting;
  }
  static {
    __name(this, "DimmerFurniWidgetPresetItem");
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
  set type(type) {
    this._type = type;
  }
  set color(color) {
    this._color = color;
  }
  set light(light) {
    this._light = light;
  }
};
