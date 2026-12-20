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
    for (let customPart of this._customParts) if (customPart.layerId === e) return customPart;
    return null;
  }
  get figureString() {
    let figureString = `${this.typeId} ${this.paletteId} ${this.color.toString(16)}`;
    figureString += ` ${this.customParts.length}`;
    for (let customPart of this.customParts)
      figureString += ` ${customPart.layerId} ${customPart.partId} ${customPart.paletteId}`;
    return figureString;
  }
  getCustomData(e) {
    if (e == null) return [];
    let parts = e.split(" ");
    let headOnlyOffset = this._headOnly ? 1 : 0;
    let customDataStart = 4 + headOnlyOffset;
    if (parts.length > customDataStart) {
      let customPartCountIndex = 3 + headOnlyOffset;
      let customPartCount = parseInt(parts[customPartCountIndex] ?? "0", 10);
      return parts.slice(customDataStart, customDataStart + customPartCount * 3);
    }
    return [];
  }
  getCustomLayerIds(e) {
    let layerIds = [];
    for (let i = 0; i < e.length; i += 3) layerIds.push(parseInt(e[i] ?? "0", 10));
    return layerIds;
  }
  getCustomPartIds(e) {
    let partIds = [];
    for (let i = 0; i < e.length; i += 3) partIds.push(parseInt(e[i + 1] ?? "0", 10));
    return partIds;
  }
  getCustomPaletteIds(e) {
    let paletteIds = [];
    for (let i = 0; i < e.length; i += 3) paletteIds.push(parseInt(e[i + 2] ?? "0", 10));
    return paletteIds;
  }
  getTypeId(e) {
    let parts = e?.split(" ") ?? [];
    return parts.length >= 1 ? parseInt(parts[0] ?? "0", 10) : 0;
  }
  getPaletteId(e) {
    let parts = e?.split(" ") ?? [];
    return parts.length >= 2 ? parseInt(parts[1] ?? "0", 10) : 0;
  }
  getColor(e) {
    let parts = e?.split(" ") ?? [];
    return parts.length >= 3 ? parseInt(parts[2] ?? "ffffff", 16) : 16777215;
  }
  getHeadOnly(e) {
    let parts = e?.split(" ") ?? [];
    return parts.length >= 4 ? parts[3] === "head" : false;
  }
};
