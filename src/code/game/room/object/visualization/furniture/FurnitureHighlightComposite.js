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
  update(sources, filters, alpha, objectType, direction, useMinimumDepth, forceRebuild) {
    alpha |= 0;
    direction |= 0;
    this.applySpriteDefaults(objectType, direction);
    if (filters == null || filters.length === 0) {
      this.clear(false);
      return;
    }
    if (sources.length === 0 || alpha <= 0) {
      this._sprite.visible = false;
      this._sprite.alpha = 0;
      return;
    }
    let changed = forceRebuild || this.sourcesChanged(sources);
    if (changed) {
      this.rebuildSilhouette(sources);
    }
    if (this._silhouetteBitmap == null) {
      this.clear(false);
      return;
    }
    if (changed || filters !== this._filters || (this._filteredBitmap == null && this._filteredTexture == null)) {
      this.renderFilters(filters);
      this._filters = filters;
    }
    let sprite = this._sprite;
    sprite.asset = this._filteredBitmap;
    sprite.nativeTexture = this._filteredTexture;
    sprite.assetName = FurnitureHighlightComposite.ASSET_NAME + "_" + this._renderVersion;
    sprite.offsetX = this._offsetX;
    sprite.offsetY = this._offsetY;
    sprite.relativeDepth = FurnitureHighlightComposite.getCompositeDepth(sources, useMinimumDepth);
    sprite.alpha = alpha;
    sprite.visible = true;
  }
  clear(disposeBitmaps) {
    this._sprite.visible = false;
    this._sprite.alpha = 0;
    this._sprite.asset = null;
    this._sprite.nativeTexture = null;
    this._sprite.filters = null;
    this._filters = null;
    if (disposeBitmaps) {
      this.disposeBitmapsAndState();
    }
  }
  dispose() {
    this.clear(true);
    this._sprite.dispose();
    this._sprite = null;
  }
  applySpriteDefaults(objectType, direction) {
    let sprite = this._sprite;
    sprite.objectType = objectType;
    sprite.libraryAssetName = "";
    sprite.assetPosture = "";
    sprite.tag = FurnitureHighlightComposite.SPRITE_TAG;
    sprite.color = 16777215;
    sprite.blendMode = BlendMode.NORMAL;
    sprite.filters = null;
    sprite.flipH = false;
    sprite.flipV = false;
    sprite.direction = direction;
    sprite.alphaTolerance = AlphaTolerance.MATCH_NOTHING;
    sprite.clickHandling = false;
    sprite.skipMouseHandling = true;
    sprite.spriteType = RoomObjectSpriteType.DEFAULT;
    sprite.varyingDepth = false;
    sprite.planeId = 0;
  }
  sourcesChanged(sources) {
    if (this._sourceStates.length !== sources.length) return true;
    for (let i = 0; i < sources.length; i++) {
      let source = sources[i];
      let state = this._sourceStates[i];
      if (
        state.sprite !== source ||
        state.asset !== source.asset ||
        state.nativeTexture !== source.nativeTexture ||
        state.assetName !== source.assetName ||
        state.offsetX !== source.offsetX ||
        state.offsetY !== source.offsetY ||
        state.flipH !== source.flipH ||
        state.flipV !== source.flipV ||
        state.renderScale !== source.renderScale
      )
        return true;
    }
    return false;
  }
  rebuildSilhouette(sources) {
    let first = sources[0];
    let minX = first.offsetX;
    let minY = first.offsetY;
    let maxX = minX + first.width * first.renderScale;
    let maxY = minY + first.height * first.renderScale;
    for (let source of sources) {
      minX = Math.min(minX, source.offsetX);
      minY = Math.min(minY, source.offsetY);
      maxX = Math.max(maxX, source.offsetX + source.width * source.renderScale);
      maxY = Math.max(maxY, source.offsetY + source.height * source.renderScale);
    }
    let PADDING = FurnitureHighlightComposite.PADDING;
    this.ensureBitmapSize((maxX - minX + PADDING * 2) | 0, (maxY - minY + PADDING * 2) | 0);
    this._silhouetteBitmap.fillRect(this._silhouetteBitmap.rect, 0);
    let flashMatrix = new FlashMatrix();
    for (let source of sources) {
      let temporaryBitmap = source.asset == null ? BitmapData.fromTexture(source.nativeTexture) : null;
      let asset = source.asset ?? temporaryBitmap;
      try {
        flashMatrix.identity();
        flashMatrix.a = (source.flipH ? -1 : 1) * source.renderScale;
        flashMatrix.d = (source.flipV ? -1 : 1) * source.renderScale;
        flashMatrix.tx = source.offsetX - minX + PADDING + (source.flipH ? asset.width * source.renderScale : 0);
        flashMatrix.ty = source.offsetY - minY + PADDING + (source.flipV ? asset.height * source.renderScale : 0);
        this._silhouetteBitmap.draw(asset, flashMatrix, null, BlendMode.NORMAL, null, false);
      } finally {
        temporaryBitmap?.dispose();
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
    this._offsetX = (minX - PADDING) | 0;
    this._offsetY = (minY - PADDING) | 0;
    this._sourceStates = sources.map((sprite) => ({
      sprite,
      asset: sprite.asset,
      nativeTexture: sprite.nativeTexture,
      assetName: sprite.assetName,
      offsetX: sprite.offsetX,
      offsetY: sprite.offsetY,
      flipH: sprite.flipH,
      flipV: sprite.flipV,
      renderScale: sprite.renderScale,
    }));
  }
  ensureBitmapSize(width, height) {
    if (!(
      this._silhouetteBitmap != null &&
      this._silhouetteBitmap.width === width &&
      this._silhouetteBitmap.height === height
    )) {
      this._sprite.asset = null;
      this._sprite.nativeTexture = null;
      this._filteredTexture?.destroy(true);
      this._filteredTexture = null;
      this._silhouetteBitmap?.dispose();
      this._filteredBitmap?.dispose();
      this._filterScratchBitmap?.dispose();
      this._silhouetteBitmap = new BitmapData(width, height, true, 0);
      this._filteredBitmap = null;
      this._filterScratchBitmap = null;
    }
  }
  renderFilters(filters) {
    let silhouetteBitmap = this._silhouetteBitmap;
    if (getApplicationRenderer() != null) {
      this._filteredTexture ??= createRenderTexture(silhouetteBitmap.width, silhouetteBitmap.height);
      if (renderFiltersToTarget(silhouetteBitmap.texture, filters, this._filteredTexture)) {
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
    for (let i = 0; i < filters.length; i++)
      if (i === 0) {
        this._filteredBitmap.applyFilter(
          this._silhouetteBitmap,
          this._silhouetteBitmap.rect,
          FurnitureHighlightComposite.ZERO_POINT,
          filters[i],
        );
      } else {
        this._filterScratchBitmap.fillRect(this._filterScratchBitmap.rect, 0);
        this._filterScratchBitmap.applyFilter(
          this._silhouetteBitmap,
          this._silhouetteBitmap.rect,
          FurnitureHighlightComposite.ZERO_POINT,
          filters[i],
        );
        this._filteredBitmap.draw(this._filterScratchBitmap, void 0, null, BlendMode.NORMAL, null, false);
      }
    this._renderVersion = (this._renderVersion + 1) | 0;
  }
  static getCompositeDepth(sprites, useMinimumDepth) {
    let depth = sprites[0].relativeDepth;
    for (let sprite of sprites)
      depth = useMinimumDepth ? Math.min(depth, sprite.relativeDepth) : Math.max(depth, sprite.relativeDepth);
    return depth + (useMinimumDepth ? -this.DEPTH_EPSILON : this.DEPTH_EPSILON);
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
