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
  set hasOutline(e) {
    this._hasOutline = e;
  }
  get hasThumbnailImage() {
    return this._thumbnailImageNormal != null;
  }
  setThumbnailImages(e, t = null) {
    this._thumbnailImageNormal = e;
    this._thumbnailImageSmall = t ?? e;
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
  addThumbnailAsset(e, t) {
    for (let r = 0; r < this.spriteCount; r++) {
      if (this.getSpriteTag(t, this.direction, r) !== IsometricImageFurniVisualization.THUMBNAIL_SPRITE_TAG) continue;
      let a = `${this.getSpriteAssetNameWithoutFrame(t, r, false)}${this.getFrameNumber(t, r)}`;
      let s = this.getAsset(a, r);
      if (s == null) return;
      let o = this.generateTransformedThumbnail(e, s);
      let d = this.getThumbnailAssetName(t);
      this.clearThumbnailSpriteAssets();
      this.assetCollection?.disposeAsset(d);
      this.assetCollection?.addAsset(d, o, true, s.offsetX, s.offsetY);
      return;
    }
  }
  clearThumbnailSpriteAssets() {
    for (let e = 0; e < this.spriteCount; e++) {
      let t = this.getSprite(e);
      if (t != null && t.tag === IsometricImageFurniVisualization.THUMBNAIL_SPRITE_TAG) {
        t.asset = null;
      }
    }
  }
  generateTransformedThumbnail(e, t) {
    let a = new FlashMatrix();
    let s = t.width / e.width;
    switch (this.direction) {
      case 2:
        a.a = s;
        a.b = -0.5 * s;
        a.c = 0;
        a.d = s * 1.1;
        a.ty = 0.5 * s * e.width;
        break;
      case 0:
      case 4:
        a.a = s;
        a.b = 0.5 * s;
        a.c = 0;
        a.d = s * 1.1;
        break;
      default:
        a.a = s;
        a.d = s;
        break;
    }
    if (this._hasOutline) {
      let d = new BitmapData(t.width + 2, t.height + 2, true, 0);
      let c = new ColorTransform(0, 0, 0, 1);
      d.draw(e, a, c);
      a.tx += 1;
      a.ty -= 1;
      d.draw(e, a, c);
      a.ty += 2;
      d.draw(e, a, c);
      a.tx += 1;
      a.ty -= 1;
      d.draw(e, a, c);
      a.tx -= 1;
      d.draw(e, a);
      return d;
    }
    let o = new BitmapData(t.width, t.height, true, 0);
    o.draw(e, a);
    return o;
  }
};
