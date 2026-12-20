var FurnitureWaterAreaVisualization = class FurnitureWaterAreaVisualization extends AnimatedFurnitureVisualization {
  static {
    __name(this, "FurnitureWaterAreaVisualization");
  }
  static SHORE_SPRITE_TAG = "shore";
  _hasAnyBorder = true;
  _borderFlags = [];
  _borderCutTypes = [];
  _createdInstanceMaskSizes = [];
  _needsShoreUpdate = false;
  _sizeX = 0;
  _sizeY = 0;
  _shoreSpriteIndex = 0;
  _shoreSpriteIndexScale = -1;
  _shoreSpriteIndexDirection = -1;
  _shoreMaskBitmap = null;
  dispose() {
    let assetCollection = this.assetCollection;
    let object = this.object;
    if (assetCollection != null && object != null) {
      for (let r of this._createdInstanceMaskSizes)
        ShoreMaskCreatorUtility.disposeInstanceMask(object.getInstanceId(), r, assetCollection);
      this._createdInstanceMaskSizes = [];
    }
    this._shoreMaskBitmap?.dispose();
    this._shoreMaskBitmap = null;
    super.dispose();
  }
  updateObject(e, t) {
    return super.updateObject(e, t) ? ((this._needsShoreUpdate = true), this.updateBorderData(), true) : false;
  }
  updateAnimation(e) {
    let t = super.updateAnimation(e);
    if (this.updateInstanceShoreMask(e)) {
      let shoreSpriteIndex = this.getShoreSpriteIndex(e);
      if (shoreSpriteIndex >= 0) {
        t |= 1 << shoreSpriteIndex;
      }
    }
    return t;
  }
  getSpriteAssetName(e, t) {
    if (e === 1 || t !== this.getShoreSpriteIndex(e)) return super.getSpriteAssetName(e, t);
    if (!this._hasAnyBorder) return "";
    let object = this.object;
    return object != null ? ShoreMaskCreatorUtility.getInstanceMaskName(object.getInstanceId(), this.getSize(e)) : "";
  }
  setAnimation(e) {
    super.setAnimation(0);
  }
  getShoreSpriteIndex(shoreSpriteIndexScale) {
    if (this._shoreSpriteIndexScale === shoreSpriteIndexScale && this._shoreSpriteIndexDirection === this.direction)
      return this._shoreSpriteIndex;
    for (let i = this.spriteCount - 1; i >= 0; i--)
      if (
        this.getSpriteTag(shoreSpriteIndexScale, this.direction, i) === FurnitureWaterAreaVisualization.SHORE_SPRITE_TAG
      ) {
        this._shoreSpriteIndex = i;
        this._shoreSpriteIndexScale = shoreSpriteIndexScale;
        this._shoreSpriteIndexDirection = this.direction;
        return this._shoreSpriteIndex;
      }
    return -1;
  }
  getShoreAsset(e) {
    let shoreSpriteIndex = this.getShoreSpriteIndex(e);
    if (shoreSpriteIndex < 0) return null;
    let spriteAssetName = super.getSpriteAssetName(e, shoreSpriteIndex);
    return spriteAssetName.length > 0 ? (this.assetCollection?.getAsset(spriteAssetName) ?? null) : null;
  }
  getShoreAssetLayerA(e) {
    return this.getShoreAssetForLayer(e, "a");
  }
  getShoreAssetLayerB(e) {
    return this.getShoreAssetForLayer(e, "b");
  }
  getShoreAssetForLayer(e, t) {
    let shoreSpriteIndex = this.getShoreSpriteIndex(e);
    if (shoreSpriteIndex < 0) return null;
    let spriteAssetName = super.getSpriteAssetName(e, shoreSpriteIndex);
    if (spriteAssetName.length === 0) return null;
    let s = spriteAssetName.split("_");
    return s.length < 3 ? null : ((s[s.length - 3] = t), this.assetCollection?.getAsset(s.join("_")) ?? null);
  }
  getInstanceMask(e) {
    let object = this.object;
    let assetCollection = this.assetCollection;
    if (object == null || assetCollection == null) return null;
    let size = this.getSize(e);
    let instanceMask = ShoreMaskCreatorUtility.getInstanceMask(
      object.getInstanceId(),
      size,
      assetCollection,
      this.getShoreAsset(e),
    );
    if (instanceMask != null && !this._createdInstanceMaskSizes.includes(size)) {
      this._createdInstanceMaskSizes.push(size);
    }
    return instanceMask;
  }
  getAreaStateValue() {
    let state = this.object?.getState(0) ?? 0;
    return state >= 0 ? Math.trunc(state) : 0;
  }
  updateBorderData() {
    this.resetBorders();
    if (this.object == null) return;
    let t = this.getAreaStateValue();
    let areaData = this.getAreaData();
    let a = this._sizeX + 2;
    let s = this._sizeY + 2;
    let o = areaData[s - 1];
    for (let i = a - 1; i >= 0; i--) {
      if ((t & 1) !== 0) {
        o[i] = true;
      }
      t >>= 1;
    }
    for (let i = s - 2; i >= 1; i--) {
      o = areaData[i];
      if ((t & 1) !== 0) {
        o[a - 1] = true;
      }
      t >>= 1;
      if ((t & 1) !== 0) {
        o[0] = true;
      }
      t >>= 1;
    }
    o = areaData[0];
    for (let i = a - 1; i >= 0; i--) {
      if ((t & 1) !== 0) {
        o[i] = true;
      }
      t >>= 1;
    }
    let d = 0;
    d = this.updateTopBorder(areaData, d);
    d = this.updateRightBorder(areaData, d);
    d = this.updateBottomBorder(areaData, d);
    this.updateLeftBorder(areaData, d);
    this._hasAnyBorder = this._borderFlags.some((c) => c);
  }
  updateTopBorder(e, t) {
    let r = this._sizeX + 2;
    let a = e[0];
    let s = e[1];
    for (let i = 1; i < r - 1; i++) {
      if (!a[i]) {
        this._borderFlags[t] = true;
        let d =
          !s[i - 1] && !a[i - 1]
            ? ShoreMaskCreatorUtility.OUTER_CUT
            : a[i - 1]
              ? ShoreMaskCreatorUtility.INNER_CUT
              : ShoreMaskCreatorUtility.STRAIGHT_CUT;
        let c =
          !s[i + 1] && !a[i + 1]
            ? ShoreMaskCreatorUtility.OUTER_CUT
            : a[i + 1]
              ? ShoreMaskCreatorUtility.INNER_CUT
              : ShoreMaskCreatorUtility.STRAIGHT_CUT;
        this._borderCutTypes[t] = ShoreMaskCreatorUtility.getBorderType(d, c);
      }
      t++;
    }
    return t;
  }
  updateRightBorder(e, t) {
    let r = this._sizeX + 2;
    let a = this._sizeY + 2;
    for (let i = 1; i < a - 1; i++) {
      let o = e[i];
      let d = e[i - 1];
      let c = e[i + 1];
      if (!o[r - 1]) {
        this._borderFlags[t] = true;
        let f =
          !d[r - 2] && !d[r - 1]
            ? ShoreMaskCreatorUtility.OUTER_CUT
            : d[r - 1]
              ? ShoreMaskCreatorUtility.INNER_CUT
              : ShoreMaskCreatorUtility.STRAIGHT_CUT;
        let l =
          !c[r - 2] && !c[r - 1]
            ? ShoreMaskCreatorUtility.OUTER_CUT
            : c[r - 1]
              ? ShoreMaskCreatorUtility.INNER_CUT
              : ShoreMaskCreatorUtility.STRAIGHT_CUT;
        this._borderCutTypes[t] = ShoreMaskCreatorUtility.getBorderType(f, l);
      }
      t++;
    }
    return t;
  }
  updateBottomBorder(e, t) {
    let r = this._sizeX + 2;
    let a = this._sizeY + 2;
    let s = e[a - 1];
    let o = e[a - 2];
    for (let i = r - 2; i >= 1; i--) {
      if (!s[i]) {
        this._borderFlags[t] = true;
        let c =
          !o[i + 1] && !s[i + 1]
            ? ShoreMaskCreatorUtility.OUTER_CUT
            : s[i + 1]
              ? ShoreMaskCreatorUtility.INNER_CUT
              : ShoreMaskCreatorUtility.STRAIGHT_CUT;
        let f =
          !o[i - 1] && !s[i - 1]
            ? ShoreMaskCreatorUtility.OUTER_CUT
            : s[i - 1]
              ? ShoreMaskCreatorUtility.INNER_CUT
              : ShoreMaskCreatorUtility.STRAIGHT_CUT;
        this._borderCutTypes[t] = ShoreMaskCreatorUtility.getBorderType(c, f);
      }
      t++;
    }
    return t;
  }
  updateLeftBorder(e, t) {
    let r = this._sizeY + 2;
    for (let i = r - 2; i >= 1; i--) {
      let s = e[i];
      let o = e[i + 1];
      let d = e[i - 1];
      if (!s[0]) {
        this._borderFlags[t] = true;
        let c =
          !o[1] && !o[0]
            ? ShoreMaskCreatorUtility.OUTER_CUT
            : o[0]
              ? ShoreMaskCreatorUtility.INNER_CUT
              : ShoreMaskCreatorUtility.STRAIGHT_CUT;
        let f =
          !d[1] && !d[0]
            ? ShoreMaskCreatorUtility.OUTER_CUT
            : d[0]
              ? ShoreMaskCreatorUtility.INNER_CUT
              : ShoreMaskCreatorUtility.STRAIGHT_CUT;
        this._borderCutTypes[t] = ShoreMaskCreatorUtility.getBorderType(c, f);
      }
      t++;
    }
    return t;
  }
  resetBorders() {
    if (this._sizeX === 0 || this._sizeY === 0) {
      let model = this.object?.getModel();
      if (model == null) return;
      this._sizeX = model.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_X);
      this._sizeY = model.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Y);
    }
    this._borderFlags = [];
    this._borderCutTypes = [];
    for (let i = 0; i < this._sizeX * 2 + this._sizeY * 2; i++) {
      this._borderFlags.push(false);
      this._borderCutTypes.push(ShoreMaskCreatorUtility.STRAIGHT_CUT);
    }
  }
  getAreaData() {
    let e = this._sizeX + 2;
    let t = this._sizeY + 2;
    let r = [];
    for (let i = 0; i < t; i++) {
      let s = [];
      for (let j = e - 1; j >= 0; j--) s.push(false);
      r.push(s);
    }
    for (let i = 1; i < t - 1; i++) {
      let s = r[i];
      for (let j = 1; j < e - 1; j++) s[j] = true;
    }
    return r;
  }
  initializeShoreMasks(e) {
    return ShoreMaskCreatorUtility.initializeShoreMasks(this.getSize(e), this.assetCollection, this.getShoreAsset(e));
  }
  createShoreMask(e, t, r) {
    if (this._shoreMaskBitmap == null || this._shoreMaskBitmap.width < e || this._shoreMaskBitmap.height < t) {
      this._shoreMaskBitmap?.dispose();
      this._shoreMaskBitmap = ShoreMaskCreatorUtility.createEmptyMask(e, t);
    }
    return ShoreMaskCreatorUtility.createShoreMask2x2(
      this._shoreMaskBitmap,
      this.getSize(r),
      this._borderFlags,
      this._borderCutTypes,
      this.assetCollection,
    );
  }
  multiplyAlpha(e, t) {
    let r = e.clone();
    for (let i = 0; i < r.height; i++)
      for (let j = 0; j < r.width; j++) {
        let o = r.getPixel32(j, i) >>> 0;
        let d = (o >>> 24) & 255;
        let c = (t.getPixel32(j, i) >>> 24) & 255;
        let f = Math.trunc((d * c) / 255);
        r.setPixel32(j, i, ((f << 24) | (o & 16777215)) >>> 0);
      }
    return r;
  }
  replaceAlpha(e, t) {
    let r = e.clone();
    for (let i = 0; i < r.height; i++)
      for (let j = 0; j < r.width; j++) {
        let o = r.getPixel32(j, i) >>> 0;
        let d = (t.getPixel32(j, i) >>> 24) & 255;
        r.setPixel32(j, i, ((d << 24) | (o & 16777215)) >>> 0);
      }
    return r;
  }
  composeShoreLayers(e, t, r, a) {
    let bitmapData = new BitmapData(e.width, e.height, true, 0);
    let content = this.getShoreAssetLayerB(t)?.asset?.content;
    let shoreAssetLayerA = this.getShoreAssetLayerA(t);
    let content2 = shoreAssetLayerA?.asset?.content;
    if (content != null && content.width > 0 && content.height > 0) {
      bitmapData.fillRect(bitmapData.rect, content.getPixel32(0, 0));
    }
    if (content2 != null) {
      let flashPoint = new FlashPoint(
        Math.trunc((shoreAssetLayerA?.offsetX ?? 0) - r.offsetX),
        Math.trunc((shoreAssetLayerA?.offsetY ?? 0) - r.offsetY),
      );
      bitmapData.copyPixels(content2, content2.rect, flashPoint, null, null, true);
    }
    bitmapData.copyPixels(a, a.rect, new FlashPoint(0, 0), null, null, true);
    return bitmapData;
  }
  createSolidMask(e) {
    let bitmapData = new BitmapData(e.width, e.height, true, 0);
    for (let i = 0; i < e.height; i++)
      for (let j = 0; j < e.width; j++)
        if (((e.getPixel32(j, i) >>> 24) & 255) > 0) {
          bitmapData.setPixel32(j, i, 4294967295);
        }
    return bitmapData;
  }
  updateInstanceShoreMask(e) {
    if (!this._needsShoreUpdate) return false;
    let instanceMask = this.getInstanceMask(e);
    if (instanceMask?.asset == null || !this.initializeShoreMasks(e)) return false;
    let asset = instanceMask.asset;
    if (!(asset instanceof BitmapDataAsset)) return false;
    let width = instanceMask.width;
    let height = instanceMask.height;
    if (width <= 0 || height <= 0) return false;
    let shoreMask = this.createShoreMask(width, height, e);
    let shoreAsset = this.getShoreAsset(e);
    let content = shoreAsset?.asset?.content;
    if (shoreAsset == null || content == null) return false;
    let f = this.composeShoreLayers(shoreMask, e, shoreAsset, content);
    let l = this.replaceAlpha(f, shoreMask);
    let solidMask = this.createSolidMask(l);
    let _ = this.multiplyAlpha(content, shoreMask);
    let u = this.multiplyAlpha(_, solidMask);
    f.dispose();
    l.dispose();
    solidMask.dispose();
    _.dispose();
    asset.setUnknownContent(u);
    this._needsShoreUpdate = false;
    return true;
  }
};
