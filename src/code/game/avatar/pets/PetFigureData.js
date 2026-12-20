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
  constructor(figureString) {
    this._typeId = this.getTypeId(figureString);
    this._paletteId = this.getPaletteId(figureString);
    this._color = this.getColor(figureString);
    this._headOnly = this.getHeadOnly(figureString);
    let customData = this.getCustomData(figureString);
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
  getCustomPart(layerId) {
    for (let customPart of this._customParts) if (customPart.layerId === layerId) return customPart;
    return null;
  }
  get figureString() {
    let figureString = `${this.typeId} ${this.paletteId} ${this.color.toString(16)}`;
    figureString += ` ${this.customParts.length}`;
    for (let customPart of this.customParts)
      figureString += ` ${customPart.layerId} ${customPart.partId} ${customPart.paletteId}`;
    return figureString;
  }
  getCustomData(figureString) {
    if (figureString == null) return [];
    let parts = figureString.split(" ");
    let headOnlyOffset = this._headOnly ? 1 : 0;
    let customDataStart = 4 + headOnlyOffset;
    if (parts.length > customDataStart) {
      let customPartCountIndex = 3 + headOnlyOffset;
      let customPartCount = parseInt(parts[customPartCountIndex] ?? "0", 10);
      return parts.slice(customDataStart, customDataStart + customPartCount * 3);
    }
    return [];
  }
  getCustomLayerIds(customData) {
    let layerIds = [];
    for (let i = 0; i < customData.length; i += 3) layerIds.push(parseInt(customData[i] ?? "0", 10));
    return layerIds;
  }
  getCustomPartIds(customData) {
    let partIds = [];
    for (let i = 0; i < customData.length; i += 3) partIds.push(parseInt(customData[i + 1] ?? "0", 10));
    return partIds;
  }
  getCustomPaletteIds(customData) {
    let paletteIds = [];
    for (let i = 0; i < customData.length; i += 3) paletteIds.push(parseInt(customData[i + 2] ?? "0", 10));
    return paletteIds;
  }
  getTypeId(figureString) {
    let parts = figureString?.split(" ") ?? [];
    return parts.length >= 1 ? parseInt(parts[0] ?? "0", 10) : 0;
  }
  getPaletteId(figureString) {
    let parts = figureString?.split(" ") ?? [];
    return parts.length >= 2 ? parseInt(parts[1] ?? "0", 10) : 0;
  }
  getColor(figureString) {
    let parts = figureString?.split(" ") ?? [];
    return parts.length >= 3 ? parseInt(parts[2] ?? "ffffff", 16) : 16777215;
  }
  getHeadOnly(figureString) {
    let parts = figureString?.split(" ") ?? [];
    return parts.length >= 4 ? parts[3] === "head" : false;
  }
};
