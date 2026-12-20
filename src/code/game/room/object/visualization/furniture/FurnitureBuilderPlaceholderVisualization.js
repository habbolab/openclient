var FurnitureBuilderPlaceholderVisualization = class extends FurnitureVisualization {
  static {
    __name(this, "FurnitureBuilderPlaceholderVisualization");
  }
  _sizeX = -1;
  _sizeY = -1;
  updateModel(scale) {
    let changed = super.updateModel(scale);
    let model = this.object?.getModel();
    if (model == null) return changed;
    let sizeX = model.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_X);
    let sizeY = model.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Y);
    if (sizeX !== this._sizeX || sizeY !== this._sizeY) {
      this._sizeX = sizeX;
      this._sizeY = sizeY;
      this.instantiateSprites(scale);
    }
    return changed;
  }
  updateLayerCount(layerCount, scale) {
    this.layerCount = layerCount;
    if (this._sizeX * this._sizeY > 1) {
      this.layerCount *= this._sizeX * this._sizeY;
    }
    this._shadowLayerIndex = -1;
    this.reserveVariableFxOverlaySprite();
  }
  getAdditionalSpriteCount(scale) {
    return 0;
  }
  getSpriteTag(scale, direction, layerId) {
    return super.getSpriteTag(scale, direction, this.getIndex(scale, layerId));
  }
  getSpriteAlpha(scale, direction, layerId) {
    return super.getSpriteAlpha(scale, direction, this.getIndex(scale, layerId));
  }
  getSpriteColor(scale, layerId, selectedColor) {
    return super.getSpriteColor(scale, this.getIndex(scale, layerId), selectedColor);
  }
  getSpriteAssetName(scale, layerId) {
    return super.getSpriteAssetName(scale, this.getIndex(scale, layerId));
  }
  getSpriteXOffset(scale, direction, layerId) {
    let spriteXOffset = super.getSpriteXOffset(scale, direction, this.getIndex(scale, layerId));
    let layerCount = this.data?.getLayerCount(scale) ?? 0;
    let tileIndex = layerCount > 0 ? Math.trunc(layerId / layerCount) : 0;
    let tileYIndex = this._sizeY > 0 ? tileIndex % this._sizeY : 0;
    let tileXIndex = this._sizeY > 0 ? Math.trunc(tileIndex / this._sizeY) : 0;
    return spriteXOffset + ((tileYIndex - tileXIndex) * scale) / 2;
  }
  getSpriteYOffset(scale, direction, layerId) {
    let spriteYOffset = super.getSpriteYOffset(scale, direction, this.getIndex(scale, layerId));
    let layerCount = this.data?.getLayerCount(scale) ?? 0;
    let tileIndex = layerCount > 0 ? Math.trunc(layerId / layerCount) : 0;
    let tileYIndex = this._sizeY > 0 ? tileIndex % this._sizeY : 0;
    let tileXIndex = this._sizeY > 0 ? Math.trunc(tileIndex / this._sizeY) : 0;
    return spriteYOffset + ((tileYIndex + tileXIndex) * scale) / 4;
  }
  getSpriteMouseCapture(scale, direction, layerId) {
    return super.getSpriteMouseCapture(scale, direction, this.getIndex(scale, layerId));
  }
  getSpriteInk(scale, direction, layerId) {
    return super.getSpriteInk(scale, direction, this.getIndex(scale, layerId));
  }
  getSpriteZOffset(scale, direction, layerId) {
    return super.getSpriteZOffset(scale, direction, this.getIndex(scale, layerId));
  }
  instantiateSprites(scale) {
    let layerCount = this.data?.getLayerCount(scale) ?? 0;
    this.updateLayerCount(layerCount, scale);
    this.createSprites(this.layerCount);
    this.updateSprites(scale, true, 0);
  }
  getIndex(scale, layerId) {
    let layerCount = this.data?.getLayerCount(scale) ?? 0;
    return layerCount > 0 ? layerId % layerCount : layerId;
  }
};
