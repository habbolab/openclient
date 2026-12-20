var IsometricImageFurniVisualization = class IsometricImageFurniVisualization extends AnimatedFurnitureVisualization {
  static {
    __name(this, "IsometricImageFurniVisualization");
  }
  static THUMBNAIL_SPRITE_TAG = "THUMBNAIL";
  _thumbnailAssetNameSmall = null;
  _thumbnailAssetNameNormal = null;
  _hasOutline = false;
  _thumbnailImageSmall = null;
  _thumbnailImageNormal = null;
  _thumbnailDirection = 0;
  _thumbnailChanged = false;
  set hasOutline(hasOutline) {
    this._hasOutline = hasOutline;
  }
  get hasThumbnailImage() {
    return this._thumbnailImageNormal != null;
  }
  setThumbnailImages(thumbnailImageNormal, t = null) {
    this._thumbnailImageNormal = thumbnailImageNormal;
    this._thumbnailImageSmall = t ?? thumbnailImageNormal;
    this._thumbnailChanged = true;
  }
  updateModel(e) {
    let t = super.updateModel(e);
    return this.object == null || (!this._thumbnailChanged && this._thumbnailDirection === this.direction)
      ? t
      : (this.refreshThumbnail(), true);
  }
  getSpriteAssetName(e, t) {
    return this._thumbnailImageNormal == null ||
      this.getSpriteTag(e, this.direction, t) !== IsometricImageFurniVisualization.THUMBNAIL_SPRITE_TAG
      ? super.getSpriteAssetName(e, t)
      : this.getThumbnailAssetName(e);
  }
  getThumbnailAssetName(e) {
    if (this._thumbnailAssetNameSmall == null && this.object != null) {
      this._thumbnailAssetNameSmall = this.getFullThumbnailAssetName(this.object.getId(), 32);
      this._thumbnailAssetNameNormal = this.getFullThumbnailAssetName(this.object.getId(), 64);
    }
    return e === 32 ? (this._thumbnailAssetNameSmall ?? "") : (this._thumbnailAssetNameNormal ?? "");
  }
  getFullThumbnailAssetName(e, t) {
    return [this.type, e, "thumb", t].join("_");
  }
  refreshThumbnail() {
    if (this.assetCollection != null) {
      if (this._thumbnailImageNormal != null) {
        this.addThumbnailAsset(this._thumbnailImageNormal, 64);
        if (this._thumbnailImageSmall != null) {
          this.addThumbnailAsset(this._thumbnailImageSmall, 32);
        }
      } else {
        this.clearThumbnailSpriteAssets();
        this.assetCollection.disposeAsset(this.getThumbnailAssetName(64));
        this.assetCollection.disposeAsset(this.getThumbnailAssetName(32));
      }
      this._thumbnailChanged = false;
      this._thumbnailDirection = this.direction;
    }
  }
  addThumbnailAsset(bitmapData, t) {
    for (let i = 0; i < this.spriteCount; i++) {
      if (this.getSpriteTag(t, this.direction, i) !== IsometricImageFurniVisualization.THUMBNAIL_SPRITE_TAG) continue;
      let a = `${this.getSpriteAssetNameWithoutFrame(t, i, false)}${this.getFrameNumber(t, i)}`;
      let asset = this.getAsset(a, i);
      if (asset == null) return;
      let o = this.generateTransformedThumbnail(bitmapData, asset);
      let thumbnailAssetName = this.getThumbnailAssetName(t);
      this.clearThumbnailSpriteAssets();
      this.assetCollection?.disposeAsset(thumbnailAssetName);
      this.assetCollection?.addAsset(thumbnailAssetName, o, true, asset.offsetX, asset.offsetY);
      return;
    }
  }
  clearThumbnailSpriteAssets() {
    for (let i = 0; i < this.spriteCount; i++) {
      let sprite = this.getSprite(i);
      if (sprite != null && sprite.tag === IsometricImageFurniVisualization.THUMBNAIL_SPRITE_TAG) {
        sprite.asset = null;
      }
    }
  }
  generateTransformedThumbnail(bitmapData, graphicAsset) {
    let flashMatrix = new FlashMatrix();
    let s = graphicAsset.width / bitmapData.width;
    switch (this.direction) {
      case 2:
        flashMatrix.a = s;
        flashMatrix.b = -0.5 * s;
        flashMatrix.c = 0;
        flashMatrix.d = s * 1.1;
        flashMatrix.ty = 0.5 * s * bitmapData.width;
        break;
      case 0:
      case 4:
        flashMatrix.a = s;
        flashMatrix.b = 0.5 * s;
        flashMatrix.c = 0;
        flashMatrix.d = s * 1.1;
        break;
      default:
        flashMatrix.a = s;
        flashMatrix.d = s;
        break;
    }
    if (this._hasOutline) {
      let bitmapData2 = new BitmapData(graphicAsset.width + 2, graphicAsset.height + 2, true, 0);
      let colorTransform = new ColorTransform(0, 0, 0, 1);
      bitmapData2.draw(bitmapData, flashMatrix, colorTransform);
      flashMatrix.tx += 1;
      flashMatrix.ty -= 1;
      bitmapData2.draw(bitmapData, flashMatrix, colorTransform);
      flashMatrix.ty += 2;
      bitmapData2.draw(bitmapData, flashMatrix, colorTransform);
      flashMatrix.tx += 1;
      flashMatrix.ty -= 1;
      bitmapData2.draw(bitmapData, flashMatrix, colorTransform);
      flashMatrix.tx -= 1;
      bitmapData2.draw(bitmapData, flashMatrix);
      return bitmapData2;
    }
    let bitmapData2 = new BitmapData(graphicAsset.width, graphicAsset.height, true, 0);
    bitmapData2.draw(bitmapData, flashMatrix);
    return bitmapData2;
  }
};
