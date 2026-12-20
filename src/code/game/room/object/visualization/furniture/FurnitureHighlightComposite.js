var FurnitureHighlightComposite = class FurnitureHighlightComposite {
  static {
    __name(this, "FurnitureHighlightComposite");
  }
  static PADDING = 32;
  static DEPTH_EPSILON = 5e-4;
  static ZERO_POINT = new FlashPoint();
  static ASSET_NAME = "wired_highlight_composite";
  static SPRITE_TAG = "wired_highlight";
  _sprite = new RoomObjectSprite();
  _silhouetteBitmap = null;
  _filteredBitmap = null;
  _filteredTexture = null;
  _filterScratchBitmap = null;
  _sourceStates = [];
  _filters = null;
  _offsetX = 0;
  _offsetY = 0;
  _renderVersion = 0;
  get sprite() {
    return this._sprite;
  }
  update(e, filters, r, a, s, o, d) {
    r |= 0;
    s |= 0;
    this.applySpriteDefaults(a, s);
    if (filters == null || filters.length === 0) {
      this.clear(false);
      return;
    }
    if (e.length === 0 || r <= 0) {
      this._sprite.visible = false;
      this._sprite.alpha = 0;
      return;
    }
    let c = d || this.sourcesChanged(e);
    if (c) {
      this.rebuildSilhouette(e);
    }
    if (this._silhouetteBitmap == null) {
      this.clear(false);
      return;
    }
    if (c || filters !== this._filters || (this._filteredBitmap == null && this._filteredTexture == null)) {
      this.renderFilters(filters);
      this._filters = filters;
    }
    let sprite = this._sprite;
    sprite.asset = this._filteredBitmap;
    sprite.nativeTexture = this._filteredTexture;
    sprite.assetName = FurnitureHighlightComposite.ASSET_NAME + "_" + this._renderVersion;
    sprite.offsetX = this._offsetX;
    sprite.offsetY = this._offsetY;
    sprite.relativeDepth = FurnitureHighlightComposite.getCompositeDepth(e, o);
    sprite.alpha = r;
    sprite.visible = true;
  }
  clear(e) {
    this._sprite.visible = false;
    this._sprite.alpha = 0;
    this._sprite.asset = null;
    this._sprite.nativeTexture = null;
    this._sprite.filters = null;
    this._filters = null;
    if (e) {
      this.disposeBitmapsAndState();
    }
  }
  dispose() {
    this.clear(true);
    this._sprite.dispose();
    this._sprite = null;
  }
  applySpriteDefaults(e, t) {
    let sprite = this._sprite;
    sprite.objectType = e;
    sprite.libraryAssetName = "";
    sprite.assetPosture = "";
    sprite.tag = FurnitureHighlightComposite.SPRITE_TAG;
    sprite.color = 16777215;
    sprite.blendMode = BlendMode.NORMAL;
    sprite.filters = null;
    sprite.flipH = false;
    sprite.flipV = false;
    sprite.direction = t;
    sprite.alphaTolerance = AlphaTolerance.MATCH_NOTHING;
    sprite.clickHandling = false;
    sprite.skipMouseHandling = true;
    sprite.spriteType = RoomObjectSpriteType.DEFAULT;
    sprite.varyingDepth = false;
    sprite.planeId = 0;
  }
  sourcesChanged(e) {
    if (this._sourceStates.length !== e.length) return true;
    for (let i = 0; i < e.length; i++) {
      let r = e[i];
      let a = this._sourceStates[i];
      if (
        a.sprite !== r ||
        a.asset !== r.asset ||
        a.nativeTexture !== r.nativeTexture ||
        a.assetName !== r.assetName ||
        a.offsetX !== r.offsetX ||
        a.offsetY !== r.offsetY ||
        a.flipH !== r.flipH ||
        a.flipV !== r.flipV ||
        a.renderScale !== r.renderScale
      )
        return true;
    }
    return false;
  }
  rebuildSilhouette(e) {
    let t = e[0];
    let r = t.offsetX;
    let a = t.offsetY;
    let s = r + t.width * t.renderScale;
    let o = a + t.height * t.renderScale;
    for (let f of e) {
      r = Math.min(r, f.offsetX);
      a = Math.min(a, f.offsetY);
      s = Math.max(s, f.offsetX + f.width * f.renderScale);
      o = Math.max(o, f.offsetY + f.height * f.renderScale);
    }
    let PADDING = FurnitureHighlightComposite.PADDING;
    this.ensureBitmapSize((s - r + PADDING * 2) | 0, (o - a + PADDING * 2) | 0);
    this._silhouetteBitmap.fillRect(this._silhouetteBitmap.rect, 0);
    let flashMatrix = new FlashMatrix();
    for (let f of e) {
      let l = f.asset == null ? BitmapData.fromTexture(f.nativeTexture) : null;
      let asset = f.asset ?? l;
      try {
        flashMatrix.identity();
        flashMatrix.a = (f.flipH ? -1 : 1) * f.renderScale;
        flashMatrix.d = (f.flipV ? -1 : 1) * f.renderScale;
        flashMatrix.tx = f.offsetX - r + PADDING + (f.flipH ? asset.width * f.renderScale : 0);
        flashMatrix.ty = f.offsetY - a + PADDING + (f.flipV ? asset.height * f.renderScale : 0);
        this._silhouetteBitmap.draw(asset, flashMatrix, null, BlendMode.NORMAL, null, false);
      } finally {
        l?.dispose();
      }
    }
    this._silhouetteBitmap.threshold(
      this._silhouetteBitmap,
      this._silhouetteBitmap.rect,
      FurnitureHighlightComposite.ZERO_POINT,
      ">",
      0,
      4294967295,
      4278190080,
      false,
    );
    this._offsetX = (r - PADDING) | 0;
    this._offsetY = (a - PADDING) | 0;
    this._sourceStates = e.map((f) => ({
      sprite: f,
      asset: f.asset,
      nativeTexture: f.nativeTexture,
      assetName: f.assetName,
      offsetX: f.offsetX,
      offsetY: f.offsetY,
      flipH: f.flipH,
      flipV: f.flipV,
      renderScale: f.renderScale,
    }));
  }
  ensureBitmapSize(e, t) {
    if (!(
      this._silhouetteBitmap != null &&
      this._silhouetteBitmap.width === e &&
      this._silhouetteBitmap.height === t
    )) {
      this._sprite.asset = null;
      this._sprite.nativeTexture = null;
      this._filteredTexture?.destroy(true);
      this._filteredTexture = null;
      this._silhouetteBitmap?.dispose();
      this._filteredBitmap?.dispose();
      this._filterScratchBitmap?.dispose();
      this._silhouetteBitmap = new BitmapData(e, t, true, 0);
      this._filteredBitmap = null;
      this._filterScratchBitmap = null;
    }
  }
  renderFilters(e) {
    let silhouetteBitmap = this._silhouetteBitmap;
    if (getApplicationRenderer() != null) {
      this._filteredTexture ??= createRenderTexture(silhouetteBitmap.width, silhouetteBitmap.height);
      if (renderFiltersToTarget(silhouetteBitmap.texture, e, this._filteredTexture)) {
        this._filteredBitmap?.dispose();
        this._filteredBitmap = null;
        this._renderVersion = (this._renderVersion + 1) | 0;
        return;
      }
      this._filteredTexture.destroy(true);
      this._filteredTexture = null;
    }
    this._filteredBitmap ??= new BitmapData(silhouetteBitmap.width, silhouetteBitmap.height, true, 0);
    this._filterScratchBitmap ??= new BitmapData(silhouetteBitmap.width, silhouetteBitmap.height, true, 0);
    this._filteredBitmap.fillRect(this._filteredBitmap.rect, 0);
    for (let i = 0; i < e.length; i++)
      if (i === 0) {
        this._filteredBitmap.applyFilter(
          this._silhouetteBitmap,
          this._silhouetteBitmap.rect,
          FurnitureHighlightComposite.ZERO_POINT,
          e[i],
        );
      } else {
        this._filterScratchBitmap.fillRect(this._filterScratchBitmap.rect, 0);
        this._filterScratchBitmap.applyFilter(
          this._silhouetteBitmap,
          this._silhouetteBitmap.rect,
          FurnitureHighlightComposite.ZERO_POINT,
          e[i],
        );
        this._filteredBitmap.draw(this._filterScratchBitmap, void 0, null, BlendMode.NORMAL, null, false);
      }
    this._renderVersion = (this._renderVersion + 1) | 0;
  }
  static getCompositeDepth(e, t) {
    let r = e[0].relativeDepth;
    for (let a of e) r = t ? Math.min(r, a.relativeDepth) : Math.max(r, a.relativeDepth);
    return r + (t ? -this.DEPTH_EPSILON : this.DEPTH_EPSILON);
  }
  disposeBitmapsAndState() {
    this._filteredTexture?.destroy(true);
    this._filteredTexture = null;
    this._silhouetteBitmap?.dispose();
    this._filteredBitmap?.dispose();
    this._filterScratchBitmap?.dispose();
    this._silhouetteBitmap = null;
    this._filteredBitmap = null;
    this._filterScratchBitmap = null;
    this._sourceStates = [];
  }
};
