var DimmerFurniWidgetPresetItem = class {
  constructor(e, t, r, a, s) {
    this._id = e;
    this._type = t;
    this._color = r;
    this._light = a;
    this.dimmerLighting = s;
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
  set type(e) {
    this._type = e;
  }
  set color(e) {
    this._color = e;
  }
  set light(e) {
    this._light = e;
  }
};
