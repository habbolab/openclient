var FurnitureBuilderPlaceholderVisualization = class extends FurnitureVisualization {
  static {
    __name(this, "FurnitureBuilderPlaceholderVisualization");
  }
  _sizeX = -1;
  _sizeY = -1;
  updateModel(e) {
    let t = super.updateModel(e);
    let model = this.object?.getModel();
    if (model == null) return t;
    let number = model.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_X);
    let number2 = model.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Y);
    if (number !== this._sizeX || number2 !== this._sizeY) {
      this._sizeX = number;
      this._sizeY = number2;
      this.instantiateSprites(e);
    }
    return t;
  }
  updateLayerCount(layerCount, t) {
    this.layerCount = layerCount;
    if (this._sizeX * this._sizeY > 1) {
      this.layerCount *= this._sizeX * this._sizeY;
    }
    this._shadowLayerIndex = -1;
    this.reserveVariableFxOverlaySprite();
  }
  getAdditionalSpriteCount(e) {
    return 0;
  }
  getSpriteTag(e, t, r) {
    return super.getSpriteTag(e, t, this.getIndex(e, r));
  }
  getSpriteAlpha(e, t, r) {
    return super.getSpriteAlpha(e, t, this.getIndex(e, r));
  }
  getSpriteColor(e, t, r) {
    return super.getSpriteColor(e, this.getIndex(e, t), r);
  }
  getSpriteAssetName(e, t) {
    return super.getSpriteAssetName(e, this.getIndex(e, t));
  }
  getSpriteXOffset(e, t, r) {
    let spriteXOffset = super.getSpriteXOffset(e, t, this.getIndex(e, r));
    let layerCount = this.data?.getLayerCount(e) ?? 0;
    let o = layerCount > 0 ? Math.trunc(r / layerCount) : 0;
    let d = this._sizeY > 0 ? o % this._sizeY : 0;
    let c = this._sizeY > 0 ? Math.trunc(o / this._sizeY) : 0;
    return spriteXOffset + ((d - c) * e) / 2;
  }
  getSpriteYOffset(e, t, r) {
    let spriteYOffset = super.getSpriteYOffset(e, t, this.getIndex(e, r));
    let layerCount = this.data?.getLayerCount(e) ?? 0;
    let o = layerCount > 0 ? Math.trunc(r / layerCount) : 0;
    let d = this._sizeY > 0 ? o % this._sizeY : 0;
    let c = this._sizeY > 0 ? Math.trunc(o / this._sizeY) : 0;
    return spriteYOffset + ((d + c) * e) / 4;
  }
  getSpriteMouseCapture(e, t, r) {
    return super.getSpriteMouseCapture(e, t, this.getIndex(e, r));
  }
  getSpriteInk(e, t, r) {
    return super.getSpriteInk(e, t, this.getIndex(e, r));
  }
  getSpriteZOffset(e, t, r) {
    return super.getSpriteZOffset(e, t, this.getIndex(e, r));
  }
  instantiateSprites(e) {
    let layerCount = this.data?.getLayerCount(e) ?? 0;
    this.updateLayerCount(layerCount, e);
    this.createSprites(this.layerCount);
    this.updateSprites(e, true, 0);
  }
  getIndex(e, t) {
    let layerCount = this.data?.getLayerCount(e) ?? 0;
    return layerCount > 0 ? t % layerCount : t;
  }
};
