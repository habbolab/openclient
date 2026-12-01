var PetCustomPart = class {
  constructor(e, t, r) {
    this._layerId = e;
    this._partId = t;
    this._paletteId = r;
  }
  static {
    __name(this, "PetCustomPart");
  }
  get paletteId() {
    return this._paletteId;
  }
  set paletteId(e) {
    this._paletteId = e;
  }
  get partId() {
    return this._partId;
  }
  set partId(e) {
    this._partId = e;
  }
  get layerId() {
    return this._layerId;
  }
  set layerId(e) {
    this._layerId = e;
  }
};
