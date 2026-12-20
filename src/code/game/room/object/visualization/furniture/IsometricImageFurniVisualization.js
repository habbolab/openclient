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
  setThumbnailImages(thumbnailImageNormal, thumbnailImageSmall = null) {
    this._thumbnailImageNormal = thumbnailImageNormal;
    this._thumbnailImageSmall = thumbnailImageSmall ?? thumbnailImageNormal;
    this._thumbnailChanged = true;
  }
  updateModel(scale) {
    let modelChanged = super.updateModel(scale);
    return this.object == null || (!this._thumbnailChanged && this._thumbnailDirection === this.direction)
      ? modelChanged
      : (this.refreshThumbnail(), true);
  }
  getSpriteAssetName(scale, layerId) {
    return this._thumbnailImageNormal == null ||
      this.getSpriteTag(scale, this.direction, layerId) !== IsometricImageFurniVisualization.THUMBNAIL_SPRITE_TAG
      ? super.getSpriteAssetName(scale, layerId)
      : this.getThumbnailAssetName(scale);
  }
  getThumbnailAssetName(scale) {
    if (this._thumbnailAssetNameSmall == null && this.object != null) {
      this._thumbnailAssetNameSmall = this.getFullThumbnailAssetName(this.object.getId(), 32);
      this._thumbnailAssetNameNormal = this.getFullThumbnailAssetName(this.object.getId(), 64);
    }
    return scale === 32 ? (this._thumbnailAssetNameSmall ?? "") : (this._thumbnailAssetNameNormal ?? "");
  }
  getFullThumbnailAssetName(objectId, size) {
    return [this.type, objectId, "thumb", size].join("_");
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
  addThumbnailAsset(bitmapData, scale) {
    for (let i = 0; i < this.spriteCount; i++) {
      if (this.getSpriteTag(scale, this.direction, i) !== IsometricImageFurniVisualization.THUMBNAIL_SPRITE_TAG)
        continue;
      let assetName = `${this.getSpriteAssetNameWithoutFrame(scale, i, false)}${this.getFrameNumber(scale, i)}`;
      let asset = this.getAsset(assetName, i);
      if (asset == null) return;
      let transformedThumbnail = this.generateTransformedThumbnail(bitmapData, asset);
      let thumbnailAssetName = this.getThumbnailAssetName(scale);
      this.clearThumbnailSpriteAssets();
      this.assetCollection?.disposeAsset(thumbnailAssetName);
      this.assetCollection?.addAsset(thumbnailAssetName, transformedThumbnail, true, asset.offsetX, asset.offsetY);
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
    let scaleFactor = graphicAsset.width / bitmapData.width;
    switch (this.direction) {
      case 2:
        flashMatrix.a = scaleFactor;
        flashMatrix.b = -0.5 * scaleFactor;
        flashMatrix.c = 0;
        flashMatrix.d = scaleFactor * 1.1;
        flashMatrix.ty = 0.5 * scaleFactor * bitmapData.width;
        break;
      case 0:
      case 4:
        flashMatrix.a = scaleFactor;
        flashMatrix.b = 0.5 * scaleFactor;
        flashMatrix.c = 0;
        flashMatrix.d = scaleFactor * 1.1;
        break;
      default:
        flashMatrix.a = scaleFactor;
        flashMatrix.d = scaleFactor;
        break;
    }
    if (this._hasOutline) {
      let outlinedBitmap = new BitmapData(graphicAsset.width + 2, graphicAsset.height + 2, true, 0);
      let colorTransform = new ColorTransform(0, 0, 0, 1);
      outlinedBitmap.draw(bitmapData, flashMatrix, colorTransform);
      flashMatrix.tx += 1;
      flashMatrix.ty -= 1;
      outlinedBitmap.draw(bitmapData, flashMatrix, colorTransform);
      flashMatrix.ty += 2;
      outlinedBitmap.draw(bitmapData, flashMatrix, colorTransform);
      flashMatrix.tx += 1;
      flashMatrix.ty -= 1;
      outlinedBitmap.draw(bitmapData, flashMatrix, colorTransform);
      flashMatrix.tx -= 1;
      outlinedBitmap.draw(bitmapData, flashMatrix);
      return outlinedBitmap;
    }
    let transformedBitmap = new BitmapData(graphicAsset.width, graphicAsset.height, true, 0);
    transformedBitmap.draw(bitmapData, flashMatrix);
    return transformedBitmap;
  }
};
