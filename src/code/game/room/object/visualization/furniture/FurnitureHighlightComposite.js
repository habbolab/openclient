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
  update(e, t, r, a, s, o, d) {
    r |= 0;
    s |= 0;
    this.applySpriteDefaults(a, s);
    if (t == null || t.length === 0) {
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
    if (c || t !== this._filters || (this._filteredBitmap == null && this._filteredTexture == null)) {
      this.renderFilters(t);
      this._filters = t;
    }
    let f = this._sprite;
    f.asset = this._filteredBitmap;
    f.nativeTexture = this._filteredTexture;
    f.assetName = FurnitureHighlightComposite.ASSET_NAME + "_" + this._renderVersion;
    f.offsetX = this._offsetX;
    f.offsetY = this._offsetY;
    f.relativeDepth = FurnitureHighlightComposite.getCompositeDepth(e, o);
    f.alpha = r;
    f.visible = true;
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
    let r = this._sprite;
    r.objectType = e;
    r.libraryAssetName = "";
    r.assetPosture = "";
    r.tag = FurnitureHighlightComposite.SPRITE_TAG;
    r.color = 16777215;
    r.blendMode = BlendMode.NORMAL;
    r.filters = null;
    r.flipH = false;
    r.flipV = false;
    r.direction = t;
    r.alphaTolerance = AlphaTolerance.MATCH_NOTHING;
    r.clickHandling = false;
    r.skipMouseHandling = true;
    r.spriteType = RoomObjectSpriteType.DEFAULT;
    r.varyingDepth = false;
    r.planeId = 0;
  }
  sourcesChanged(e) {
    if (this._sourceStates.length !== e.length) return true;
    for (let t = 0; t < e.length; t++) {
      let r = e[t];
      let a = this._sourceStates[t];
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
    let d = FurnitureHighlightComposite.PADDING;
    this.ensureBitmapSize((s - r + d * 2) | 0, (o - a + d * 2) | 0);
    this._silhouetteBitmap.fillRect(this._silhouetteBitmap.rect, 0);
    let c = new FlashMatrix();
    for (let f of e) {
      let l = f.asset == null ? BitmapData.fromTexture(f.nativeTexture) : null;
      let b = f.asset ?? l;
      try {
        c.identity();
        c.a = (f.flipH ? -1 : 1) * f.renderScale;
        c.d = (f.flipV ? -1 : 1) * f.renderScale;
        c.tx = f.offsetX - r + d + (f.flipH ? b.width * f.renderScale : 0);
        c.ty = f.offsetY - a + d + (f.flipV ? b.height * f.renderScale : 0);
        this._silhouetteBitmap.draw(b, c, null, BlendMode.NORMAL, null, false);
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
    this._offsetX = (r - d) | 0;
    this._offsetY = (a - d) | 0;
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
    let t = this._silhouetteBitmap;
    if (getApplicationRenderer() != null) {
      this._filteredTexture ??= createRenderTexture(t.width, t.height);
      if (renderFiltersToTarget(t.texture, e, this._filteredTexture)) {
        this._filteredBitmap?.dispose();
        this._filteredBitmap = null;
        this._renderVersion = (this._renderVersion + 1) | 0;
        return;
      }
      this._filteredTexture.destroy(true);
      this._filteredTexture = null;
    }
    this._filteredBitmap ??= new BitmapData(t.width, t.height, true, 0);
    this._filterScratchBitmap ??= new BitmapData(t.width, t.height, true, 0);
    this._filteredBitmap.fillRect(this._filteredBitmap.rect, 0);
    for (let r = 0; r < e.length; r++)
      if (r === 0) {
        this._filteredBitmap.applyFilter(
          this._silhouetteBitmap,
          this._silhouetteBitmap.rect,
          FurnitureHighlightComposite.ZERO_POINT,
          e[r],
        );
      } else {
        this._filterScratchBitmap.fillRect(this._filterScratchBitmap.rect, 0);
        this._filterScratchBitmap.applyFilter(
          this._silhouetteBitmap,
          this._silhouetteBitmap.rect,
          FurnitureHighlightComposite.ZERO_POINT,
          e[r],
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
