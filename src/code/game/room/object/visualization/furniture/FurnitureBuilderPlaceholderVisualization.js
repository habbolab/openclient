var FurnitureBuilderPlaceholderVisualization = class extends FurnitureVisualization {
  static {
    __name(this, "FurnitureBuilderPlaceholderVisualization");
  }
  _sizeX = -1;
  _sizeY = -1;
  updateModel(e) {
    let t = super.updateModel(e);
    let r = this.object?.getModel();
    if (r == null) return t;
    let a = r.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_X);
    let s = r.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Y);
    if (a !== this._sizeX || s !== this._sizeY) {
      this._sizeX = a;
      this._sizeY = s;
      this.instantiateSprites(e);
    }
    return t;
  }
  updateLayerCount(e, t) {
    this.layerCount = e;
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
    let a = super.getSpriteXOffset(e, t, this.getIndex(e, r));
    let s = this.data?.getLayerCount(e) ?? 0;
    let o = s > 0 ? Math.trunc(r / s) : 0;
    let d = this._sizeY > 0 ? o % this._sizeY : 0;
    let c = this._sizeY > 0 ? Math.trunc(o / this._sizeY) : 0;
    return a + ((d - c) * e) / 2;
  }
  getSpriteYOffset(e, t, r) {
    let a = super.getSpriteYOffset(e, t, this.getIndex(e, r));
    let s = this.data?.getLayerCount(e) ?? 0;
    let o = s > 0 ? Math.trunc(r / s) : 0;
    let d = this._sizeY > 0 ? o % this._sizeY : 0;
    let c = this._sizeY > 0 ? Math.trunc(o / this._sizeY) : 0;
    return a + ((d + c) * e) / 4;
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
    let t = this.data?.getLayerCount(e) ?? 0;
    this.updateLayerCount(t, e);
    this.createSprites(this.layerCount);
    this.updateSprites(e, true, 0);
  }
  getIndex(e, t) {
    let r = this.data?.getLayerCount(e) ?? 0;
    return r > 0 ? t % r : t;
  }
};
