var PetFigureData = class {
  static {
    __name(this, "PetFigureData");
  }
  _typeId;
  _paletteId;
  _color;
  _customParts;
  _customLayerIds;
  _customPartIds;
  _customPaletteIds;
  _headOnly;
  constructor(e) {
    this._typeId = this.getTypeId(e);
    this._paletteId = this.getPaletteId(e);
    this._color = this.getColor(e);
    this._headOnly = this.getHeadOnly(e);
    let customData = this.getCustomData(e);
    this._customLayerIds = this.getCustomLayerIds(customData);
    this._customPartIds = this.getCustomPartIds(customData);
    this._customPaletteIds = this.getCustomPaletteIds(customData);
    this._customParts = [];
    for (let i = 0; i < this._customLayerIds.length; ++i)
      this._customParts.push(
        new PetCustomPart(this._customLayerIds[i], this._customPartIds[i], this._customPaletteIds[i]),
      );
  }
  get typeId() {
    return this._typeId;
  }
  get paletteId() {
    return this._paletteId;
  }
  get color() {
    return this._color;
  }
  get customLayerIds() {
    return this._customLayerIds;
  }
  get customPartIds() {
    return this._customPartIds;
  }
  get customPaletteIds() {
    return this._customPaletteIds;
  }
  get customParts() {
    return this._customParts;
  }
  get hasCustomParts() {
    return this._customLayerIds.length > 0;
  }
  get headOnly() {
    return this._headOnly;
  }
  getCustomPart(e) {
    for (let t of this._customParts) if (t.layerId === e) return t;
    return null;
  }
  get figureString() {
    let e = `${this.typeId} ${this.paletteId} ${this.color.toString(16)}`;
    e += ` ${this.customParts.length}`;
    for (let t of this.customParts) e += ` ${t.layerId} ${t.partId} ${t.paletteId}`;
    return e;
  }
  getCustomData(e) {
    if (e == null) return [];
    let t = e.split(" ");
    let r = this._headOnly ? 1 : 0;
    let a = 4 + r;
    if (t.length > a) {
      let s = 3 + r;
      let o = parseInt(t[s] ?? "0", 10);
      return t.slice(a, a + o * 3);
    }
    return [];
  }
  getCustomLayerIds(e) {
    let t = [];
    for (let i = 0; i < e.length; i += 3) t.push(parseInt(e[i] ?? "0", 10));
    return t;
  }
  getCustomPartIds(e) {
    let t = [];
    for (let i = 0; i < e.length; i += 3) t.push(parseInt(e[i + 1] ?? "0", 10));
    return t;
  }
  getCustomPaletteIds(e) {
    let t = [];
    for (let i = 0; i < e.length; i += 3) t.push(parseInt(e[i + 2] ?? "0", 10));
    return t;
  }
  getTypeId(e) {
    let t = e?.split(" ") ?? [];
    return t.length >= 1 ? parseInt(t[0] ?? "0", 10) : 0;
  }
  getPaletteId(e) {
    let t = e?.split(" ") ?? [];
    return t.length >= 2 ? parseInt(t[1] ?? "0", 10) : 0;
  }
  getColor(e) {
    let t = e?.split(" ") ?? [];
    return t.length >= 3 ? parseInt(t[2] ?? "ffffff", 16) : 16777215;
  }
  getHeadOnly(e) {
    let t = e?.split(" ") ?? [];
    return t.length >= 4 ? t[3] === "head" : false;
  }
};
