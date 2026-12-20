var PetCustomPart = class {
  constructor(layerId, partId, paletteId) {
    this._layerId = layerId;
    this._partId = partId;
    this._paletteId = paletteId;
  }
  static {
    __name(this, "PetCustomPart");
  }
  get paletteId() {
    return this._paletteId;
  }
  set paletteId(paletteId) {
    this._paletteId = paletteId;
  }
  get partId() {
    return this._partId;
  }
  set partId(partId) {
    this._partId = partId;
  }
  get layerId() {
    return this._layerId;
  }
  set layerId(layerId) {
    this._layerId = layerId;
  }
};
