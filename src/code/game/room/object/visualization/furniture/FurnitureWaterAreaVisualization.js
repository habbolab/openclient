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
    let e = this.assetCollection;
    let t = this.object;
    if (e != null && t != null) {
      for (let r of this._createdInstanceMaskSizes)
        ShoreMaskCreatorUtility.disposeInstanceMask(t.getInstanceId(), r, e);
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
      let r = this.getShoreSpriteIndex(e);
      if (r >= 0) {
        t |= 1 << r;
      }
    }
    return t;
  }
  getSpriteAssetName(e, t) {
    if (e === 1 || t !== this.getShoreSpriteIndex(e)) return super.getSpriteAssetName(e, t);
    if (!this._hasAnyBorder) return "";
    let r = this.object;
    return r != null ? ShoreMaskCreatorUtility.getInstanceMaskName(r.getInstanceId(), this.getSize(e)) : "";
  }
  setAnimation(e) {
    super.setAnimation(0);
  }
  getShoreSpriteIndex(e) {
    if (this._shoreSpriteIndexScale === e && this._shoreSpriteIndexDirection === this.direction)
      return this._shoreSpriteIndex;
    for (let t = this.spriteCount - 1; t >= 0; t--)
      if (this.getSpriteTag(e, this.direction, t) === FurnitureWaterAreaVisualization.SHORE_SPRITE_TAG) {
        this._shoreSpriteIndex = t;
        this._shoreSpriteIndexScale = e;
        this._shoreSpriteIndexDirection = this.direction;
        return this._shoreSpriteIndex;
      }
    return -1;
  }
  getShoreAsset(e) {
    let t = this.getShoreSpriteIndex(e);
    if (t < 0) return null;
    let r = super.getSpriteAssetName(e, t);
    return r.length > 0 ? (this.assetCollection?.getAsset(r) ?? null) : null;
  }
  getShoreAssetLayerA(e) {
    return this.getShoreAssetForLayer(e, "a");
  }
  getShoreAssetLayerB(e) {
    return this.getShoreAssetForLayer(e, "b");
  }
  getShoreAssetForLayer(e, t) {
    let r = this.getShoreSpriteIndex(e);
    if (r < 0) return null;
    let a = super.getSpriteAssetName(e, r);
    if (a.length === 0) return null;
    let s = a.split("_");
    return s.length < 3 ? null : ((s[s.length - 3] = t), this.assetCollection?.getAsset(s.join("_")) ?? null);
  }
  getInstanceMask(e) {
    let t = this.object;
    let r = this.assetCollection;
    if (t == null || r == null) return null;
    let a = this.getSize(e);
    let s = ShoreMaskCreatorUtility.getInstanceMask(t.getInstanceId(), a, r, this.getShoreAsset(e));
    if (s != null && !this._createdInstanceMaskSizes.includes(a)) {
      this._createdInstanceMaskSizes.push(a);
    }
    return s;
  }
  getAreaStateValue() {
    let e = this.object?.getState(0) ?? 0;
    return e >= 0 ? Math.trunc(e) : 0;
  }
  updateBorderData() {
    this.resetBorders();
    if (this.object == null) return;
    let t = this.getAreaStateValue();
    let r = this.getAreaData();
    let a = this._sizeX + 2;
    let s = this._sizeY + 2;
    let o = r[s - 1];
    for (let c = a - 1; c >= 0; c--) {
      if ((t & 1) !== 0) {
        o[c] = true;
      }
      t >>= 1;
    }
    for (let c = s - 2; c >= 1; c--) {
      o = r[c];
      if ((t & 1) !== 0) {
        o[a - 1] = true;
      }
      t >>= 1;
      if ((t & 1) !== 0) {
        o[0] = true;
      }
      t >>= 1;
    }
    o = r[0];
    for (let c = a - 1; c >= 0; c--) {
      if ((t & 1) !== 0) {
        o[c] = true;
      }
      t >>= 1;
    }
    let d = 0;
    d = this.updateTopBorder(r, d);
    d = this.updateRightBorder(r, d);
    d = this.updateBottomBorder(r, d);
    this.updateLeftBorder(r, d);
    this._hasAnyBorder = this._borderFlags.some((c) => c);
  }
  updateTopBorder(e, t) {
    let r = this._sizeX + 2;
    let a = e[0];
    let s = e[1];
    for (let o = 1; o < r - 1; o++) {
      if (!a[o]) {
        this._borderFlags[t] = true;
        let d =
          !s[o - 1] && !a[o - 1]
            ? ShoreMaskCreatorUtility.OUTER_CUT
            : a[o - 1]
              ? ShoreMaskCreatorUtility.INNER_CUT
              : ShoreMaskCreatorUtility.STRAIGHT_CUT;
        let c =
          !s[o + 1] && !a[o + 1]
            ? ShoreMaskCreatorUtility.OUTER_CUT
            : a[o + 1]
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
    for (let s = 1; s < a - 1; s++) {
      let o = e[s];
      let d = e[s - 1];
      let c = e[s + 1];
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
    for (let d = r - 2; d >= 1; d--) {
      if (!s[d]) {
        this._borderFlags[t] = true;
        let c =
          !o[d + 1] && !s[d + 1]
            ? ShoreMaskCreatorUtility.OUTER_CUT
            : s[d + 1]
              ? ShoreMaskCreatorUtility.INNER_CUT
              : ShoreMaskCreatorUtility.STRAIGHT_CUT;
        let f =
          !o[d - 1] && !s[d - 1]
            ? ShoreMaskCreatorUtility.OUTER_CUT
            : s[d - 1]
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
    for (let a = r - 2; a >= 1; a--) {
      let s = e[a];
      let o = e[a + 1];
      let d = e[a - 1];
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
      let e = this.object?.getModel();
      if (e == null) return;
      this._sizeX = e.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_X);
      this._sizeY = e.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Y);
    }
    this._borderFlags = [];
    this._borderCutTypes = [];
    for (let e = 0; e < this._sizeX * 2 + this._sizeY * 2; e++) {
      this._borderFlags.push(false);
      this._borderCutTypes.push(ShoreMaskCreatorUtility.STRAIGHT_CUT);
    }
  }
  getAreaData() {
    let e = this._sizeX + 2;
    let t = this._sizeY + 2;
    let r = [];
    for (let a = 0; a < t; a++) {
      let s = [];
      for (let o = e - 1; o >= 0; o--) s.push(false);
      r.push(s);
    }
    for (let a = 1; a < t - 1; a++) {
      let s = r[a];
      for (let o = 1; o < e - 1; o++) s[o] = true;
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
    for (let a = 0; a < r.height; a++)
      for (let s = 0; s < r.width; s++) {
        let o = r.getPixel32(s, a) >>> 0;
        let d = (o >>> 24) & 255;
        let c = (t.getPixel32(s, a) >>> 24) & 255;
        let f = Math.trunc((d * c) / 255);
        r.setPixel32(s, a, ((f << 24) | (o & 16777215)) >>> 0);
      }
    return r;
  }
  replaceAlpha(e, t) {
    let r = e.clone();
    for (let a = 0; a < r.height; a++)
      for (let s = 0; s < r.width; s++) {
        let o = r.getPixel32(s, a) >>> 0;
        let d = (t.getPixel32(s, a) >>> 24) & 255;
        r.setPixel32(s, a, ((d << 24) | (o & 16777215)) >>> 0);
      }
    return r;
  }
  composeShoreLayers(e, t, r, a) {
    let s = new BitmapData(e.width, e.height, true, 0);
    let d = this.getShoreAssetLayerB(t)?.asset?.content;
    let c = this.getShoreAssetLayerA(t);
    let f = c?.asset?.content;
    if (d != null && d.width > 0 && d.height > 0) {
      s.fillRect(s.rect, d.getPixel32(0, 0));
    }
    if (f != null) {
      let l = new FlashPoint(Math.trunc((c?.offsetX ?? 0) - r.offsetX), Math.trunc((c?.offsetY ?? 0) - r.offsetY));
      s.copyPixels(f, f.rect, l, null, null, true);
    }
    s.copyPixels(a, a.rect, new FlashPoint(0, 0), null, null, true);
    return s;
  }
  createSolidMask(e) {
    let t = new BitmapData(e.width, e.height, true, 0);
    for (let r = 0; r < e.height; r++)
      for (let a = 0; a < e.width; a++)
        if (((e.getPixel32(a, r) >>> 24) & 255) > 0) {
          t.setPixel32(a, r, 4294967295);
        }
    return t;
  }
  updateInstanceShoreMask(e) {
    if (!this._needsShoreUpdate) return false;
    let t = this.getInstanceMask(e);
    if (t?.asset == null || !this.initializeShoreMasks(e)) return false;
    let r = t.asset;
    if (!(r instanceof BitmapDataAsset)) return false;
    let a = t.width;
    let s = t.height;
    if (a <= 0 || s <= 0) return false;
    let o = this.createShoreMask(a, s, e);
    let d = this.getShoreAsset(e);
    let c = d?.asset?.content;
    if (d == null || c == null) return false;
    let f = this.composeShoreLayers(o, e, d, c);
    let l = this.replaceAlpha(f, o);
    let b = this.createSolidMask(l);
    let _ = this.multiplyAlpha(c, o);
    let u = this.multiplyAlpha(_, b);
    f.dispose();
    l.dispose();
    b.dispose();
    _.dispose();
    r.setUnknownContent(u);
    this._needsShoreUpdate = false;
    return true;
  }
};
