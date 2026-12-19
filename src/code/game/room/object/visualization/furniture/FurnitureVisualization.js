var FurnitureVisualization = class FurnitureVisualization extends RoomObjectSpriteVisualization {
  static {
    __name(this, "FurnitureVisualization");
  }
  static Z_MULTIPLIER = new FlashColorMatrixFilter([
    0.92, 0, 0, 0, 80, 0, 0.92, 0, 0, 80, 0, 0, 0.92, 0, 80, 0, 0, 0, 0.92, 0,
  ]);
  static _rebe909a74c4d45 = Math.sqrt(0.5);
  static UPDATE_INTERVAL_MS = 41;
  static VARIABLE_FX_SPRITE_TAG = "variable_fx";
  static VARIABLE_FX_ASSET_NAME = "variable_fx_stack";
  static VARIABLE_FX_STACK_LAYER = 0;
  static VARIABLE_FX_STACK_GAP = 4;
  static VARIABLE_FX_MANAGER_UPDATE_ID_UNSET = -2;
  static _assetNameBuffer = null;
  static toInt(e) {
    return Number.isFinite(e) ? e | 0 : 0;
  }
  lastUpdateTime = -1e3;
  _alphaChanged = true;
  layerCount = 0;
  _shadowLayerIndex = -1;
  _direction = -1;
  _geometryDirection = Number.NaN;
  _selectedColor = -1;
  alphaMultiplier = 1;
  _wiredAlphaMultiplier = 1;
  _wiredClickThrough = false;
  _wiredHighlightType = FurniHighlightType.OUTLINE;
  _wiredHighlightStrength = 0;
  _wiredHighlightColor = 16777215;
  _wiredHighlightFilters = null;
  _wiredHighlightFilterCache = {};
  _highlightComposite = new FurnitureHighlightComposite();
  _clickUrl = null;
  _clickHandling = false;
  _data = null;
  _type = "";
  _roomData = null;
  _variableFxStack = new StackedAdditionStack();
  _variableFxStackController = new VariableFxStackController();
  _variableFxManagerUpdateId = FurnitureVisualization.VARIABLE_FX_MANAGER_UPDATE_ID_UNSET;
  _variableFxOverlaySpriteIndex = -1;
  _variableFxAnchorY = 0;
  _variableFxAnchorX = 0;
  _assetNames = [];
  _assetNamesFrame = [];
  _cacheScale = 0;
  _cacheSize = -1;
  _cacheDirection = -1;
  _spriteTags = [];
  _spriteAlphas = [];
  _spriteColors = [];
  _spriteXOffsets = [];
  _spriteYOffsets = [];
  _spriteZOffsets = [];
  _spriteMouseCaptures = [];
  _spriteInks = [];
  _updatedLayers = 0;
  _shadowLiftAmount = 0;
  _lookThrough = false;
  _lookThroughChanged = false;
  _filters = null;
  _spriteFiltersChanged = false;
  _invisibleLayerHidden = false;
  _forcedScale = null;
  _spriteRenderScale = 1;
  set forcedScale(e) {
    if (e !== this._forcedScale) {
      this._forcedScale = e;
      this._visualizationScale = -1;
    }
  }
  get direction() {
    return this._direction;
  }
  set direction(e) {
    this._direction = e;
  }
  get type() {
    return this._type;
  }
  set roomData(e) {
    this._roomData = e;
    this._variableFxManagerUpdateId = FurnitureVisualization.VARIABLE_FX_MANAGER_UPDATE_ID_UNSET;
  }
  constructor() {
    super();
    this.reset();
    if (FurnitureVisualization._assetNameBuffer == null) {
      FurnitureVisualization._assetNameBuffer = new ByteStringBuffer();
    }
  }
  dispose() {
    this._variableFxStack?.dispose();
    this._variableFxStack = null;
    this._variableFxStackController = null;
    this._highlightComposite?.dispose();
    this._highlightComposite = null;
    this._wiredHighlightFilters = null;
    this._wiredHighlightFilterCache = {};
    super.dispose();
    this._data = null;
    this._roomData = null;
    this._assetNames = [];
    this._assetNamesFrame = [];
    this._spriteTags = [];
    this._spriteAlphas = [];
    this._spriteColors = [];
    this._spriteXOffsets = [];
    this._spriteYOffsets = [];
    this._spriteZOffsets = [];
    this._spriteMouseCaptures = [];
    this._spriteInks = [];
    this._filters = null;
  }
  reset() {
    super.reset();
    this.direction = -1;
    this._data = null;
    this.resetVariableFxStack();
    this._assetNames = [];
    this._assetNamesFrame = [];
    this._spriteTags = [];
    this._spriteAlphas = [];
    this._spriteColors = [];
    this._spriteXOffsets = [];
    this._spriteYOffsets = [];
    this._spriteZOffsets = [];
    this._spriteMouseCaptures = [];
    this._spriteInks = [];
    this._highlightComposite?.clear(true);
    this.clearSprites();
  }
  initialize(e) {
    this.reset();
    return e instanceof FurnitureVisualizationData ? ((this._data = e), (this._type = e.getType()), true) : false;
  }
  update(e, t, r, a) {
    if (e == null || t < this.lastUpdateTime + FurnitureVisualization.UPDATE_INTERVAL_MS) return;
    this.lastUpdateTime += FurnitureVisualization.UPDATE_INTERVAL_MS;
    if (this.lastUpdateTime + FurnitureVisualization.UPDATE_INTERVAL_MS < t) {
      this.lastUpdateTime = t - FurnitureVisualization.UPDATE_INTERVAL_MS;
    }
    let s = this._forcedScale ?? e.scale;
    let o = e.scale / s;
    let d = o !== this._spriteRenderScale;
    this._spriteRenderScale = o;
    if (this.updateObject(s, e.direction.x)) {
      d = true;
    }
    if (this.updateModel(s)) {
      d = true;
    }
    if (this._lookThroughChanged) {
      d = true;
      this._lookThroughChanged = false;
    }
    if (this._spriteFiltersChanged) {
      d = true;
      this._spriteFiltersChanged = false;
    }
    let c = 0;
    if (a && this._updatedLayers === 0) {
      this._updatedLayers |= this.updateAnimation(s);
    } else {
      c = this.updateAnimation(s) | this._updatedLayers;
      this._updatedLayers = 0;
    }
    let f = d || c !== 0;
    if (f) {
      this.updateSprites(s, d, c);
      this.updateWiredHighlightComposite(c !== 0);
      this._visualizationScale = s;
      this.increaseUpdateId();
    }
    if (this.updateVariableFxOverlay(s, f)) {
      this.increaseUpdateId();
    }
  }
  updateSprites(e, t, r) {
    if (this.layerCount !== this.spriteCount) {
      this.createSprites(this.layerCount);
    }
    if (t) for (let a = this.spriteCount - 1; a >= 0; a--) this.updateSprite(e, a);
    else {
      let a = 0;
      for (; r > 0;) {
        if ((r & 1) !== 0) {
          this.updateSprite(e, a);
        }
        a++;
        r >>= 1;
      }
    }
    this._alphaChanged = false;
  }
  updateSprite(e, t) {
    if (t === this._variableFxOverlaySpriteIndex) {
      this.clearVariableFxOverlaySprite(this.getSprite(t));
      return;
    }
    let r = this.getSpriteAssetName(e, t);
    let a = this.getSprite(t);
    if (a != null) {
      if (r != null && r !== "") {
        let s = this.getAsset(r, t);
        let o = s?.nativeTexture ?? null;
        let d = o == null ? s?.asset?.content : null;
        if (s != null && (o != null || d != null)) {
          a.visible = true;
          a.objectType = this._type;
          a.skipMouseHandling = this._wiredClickThrough;
          a.renderScale = this._spriteRenderScale;
          a.nativeTexture = o;
          a.asset = d;
          a.flipH = s.flipH;
          a.flipV = s.flipV;
          a.direction = this.direction;
          let c = 0;
          if (t !== this._shadowLayerIndex) {
            a.tag = this.getSpriteTag(e, this.direction, t);
            a.alpha = this.getSpriteAlpha(e, this.direction, t);
            a.color = this.getSpriteColor(e, t, this._selectedColor);
            a.offsetX = Math.round((s.offsetX + this.getSpriteXOffset(e, this.direction, t)) * this._spriteRenderScale);
            a.offsetY = Math.round((s.offsetY + this.getSpriteYOffset(e, this.direction, t)) * this._spriteRenderScale);
            a.alphaTolerance = this.getSpriteMouseCapture(e, this.direction, t)
              ? AlphaTolerance.MATCH_OPAQUE_PIXELS
              : AlphaTolerance.MATCH_NOTHING;
            a.blendMode = this.getBlendMode(this.getSpriteInk(e, this.direction, t));
            if (this.getSpriteFlipH(e, this.direction, t)) {
              a.flipH = !a.flipH;
            }
            if (this._invisibleLayerHidden && a.tag === "invisible") {
              a.alpha = 0;
              a.alphaTolerance = AlphaTolerance.MATCH_NOTHING;
            }
            c = this.getSpriteZOffset(e, this.direction, t) - t * 0.001;
          } else {
            a.offsetX = Math.round(s.offsetX * this._spriteRenderScale);
            a.offsetY = Math.round((s.offsetY + this.getSpriteYOffset(e, this.direction, t)) * this._spriteRenderScale);
            a.alpha = Math.trunc(48 * this.alphaMultiplier * this._wiredAlphaMultiplier);
            a.alphaTolerance = AlphaTolerance.MATCH_NOTHING;
            c = 1;
          }
          if (this._lookThrough) {
            a.alpha = Math.trunc(a.alpha * 0.2);
          }
          a.relativeDepth = c * FurnitureVisualization._rebe909a74c4d45;
          a.assetName = s.assetName;
          a.libraryAssetName = this.getLibraryAssetNameForSprite(s, a);
          a.assetPosture = this.getPostureForAssetFile(e, s.libraryAssetName) ?? "";
          a.clickHandling = this._clickHandling && !this._wiredClickThrough;
          this.updateSpriteFilters(e, a, t);
          return;
        }
      }
      this.resetSprite(a, t);
    }
  }
  getBlendMode(e) {
    switch (e) {
      case LayerData.INK_ADD:
        return BlendMode.ADD;
      case LayerData.INK_DARKEN:
        return BlendMode.DARKEN;
      case LayerData.INK_DIFFERENCE:
        return BlendMode.DIFFERENCE;
      case LayerData.INK_MULTIPLY:
        return BlendMode.MULTIPLY;
      case LayerData.INK_SUBTRACT:
        return BlendMode.SUBTRACT;
      case LayerData.INK_INVERT:
        return BlendMode.INVERT;
      case LayerData.INK_SCREEN:
        return BlendMode.SCREEN;
      default:
        return BlendMode.NORMAL;
    }
  }
  updateObject(e, t) {
    let r = this.object;
    let a = r?.getDirection();
    if (r == null || a == null) return false;
    if (this._objectUpdateId !== r.getUpdateID() || e !== this._visualizationScale || t !== this._geometryDirection) {
      let s = a.x - (t + 135);
      s = ((s % 360) + 360) % 360;
      if (this._data != null) {
        this.direction = this._data.getDirectionValue(e, s);
      }
      this._objectUpdateId = r.getUpdateID();
      this._geometryDirection = t;
      this._visualizationScale = e;
      this.updateAssetAndSpriteCache(e, this.direction);
      return true;
    }
    return false;
  }
  updateModel(e) {
    let t = this.object?.getModel();
    if (t == null) return false;
    let r = this.getVariableFxVisualizationManagerUpdateId();
    let a = t.getUpdateID();
    let s = this._modelUpdateId !== a;
    let o = r !== this._variableFxManagerUpdateId;
    if (s || o) {
      if (s) {
        this._selectedColor = t.getNumber(RoomObjectVariableEnum.FURNITURE_COLOR);
        let c = t.getNumber(RoomObjectVariableEnum.FURNITURE_ALPHA_MULTIPLIER);
        if (Number.isNaN(c)) {
          c = 1;
        }
        if (c !== this.alphaMultiplier) {
          this.alphaMultiplier = c;
          this._alphaChanged = true;
        }
        let f = t.getNumber(RoomObjectVariableEnum.FURNITURE_WIRED_TRANSPARENCY);
        if (Number.isNaN(f)) {
          f = 0;
        }
        f = Math.max(0, Math.min(100, f));
        let l = 1 - f / 100;
        if (l !== this._wiredAlphaMultiplier) {
          this._wiredAlphaMultiplier = l;
          this._alphaChanged = true;
        }
        this._wiredClickThrough = t.getNumber(RoomObjectVariableEnum.FURNITURE_WIRED_CLICK_THROUGH) > 0;
        this.updateWiredHighlight(t);
        let b = t.getNumber(RoomObjectVariableEnum.FURNITURE_INVISIBLE_LAYER) > 0;
        if (b !== this._invisibleLayerHidden) {
          this._invisibleLayerHidden = b;
          this._alphaChanged = true;
        }
        this._clickUrl = this.getAdClickUrl(t);
        this._clickHandling = this._clickUrl != null && this._clickUrl !== "" && this._clickUrl.startsWith("http");
        this._shadowLiftAmount = t.getNumber(RoomObjectVariableEnum.FURNITURE_LIFT_AMOUNT);
      }
      let d = this.reconcileVariableFxStatuses(
        TypeCast.as({
          value: t.getObject(RoomObjectVariableEnum.VARIABLE_FX_STATUSES),
          classType: VariableFxStatusModelData,
        }),
      );
      this._variableFxManagerUpdateId = r;
      this._modelUpdateId = a;
      return d || s;
    }
    return false;
  }
  getAdClickUrl(e) {
    return e.getString(RoomObjectVariableEnum.FURNITURE_AD_URL);
  }
  updateAnimation(e) {
    return 0;
  }
  updateLayerCount(e, t) {
    let r = this.getAdditionalSpriteCount(t);
    this.layerCount = e;
    this._shadowLayerIndex = r > 0 ? e - r : -1;
    this.reserveVariableFxOverlaySprite();
  }
  reserveVariableFxOverlaySprite() {
    this._variableFxOverlaySpriteIndex = this._shadowLayerIndex >= 0 ? this._shadowLayerIndex + 1 : this.layerCount;
    this.layerCount++;
  }
  getVariableFxVisualizationManagerUpdateId() {
    return this._roomData?.variableFxVisualizationManager?.updateId ?? -1;
  }
  reconcileVariableFxStatuses(e) {
    this._variableFxStack ??= new StackedAdditionStack();
    this._variableFxStackController ??= new VariableFxStackController();
    return this._variableFxStackController.reconcile(
      e,
      this._roomData?.variableFxVisualizationManager ?? null,
      this._roomData?.variableFxAssetProvider ?? null,
      this._roomData?.variableFxRendererRegistry ?? null,
      this._variableFxStack,
      FurnitureVisualization.VARIABLE_FX_STACK_LAYER,
      getTimer(),
    );
  }
  resetVariableFxStack() {
    this._variableFxStack?.dispose();
    this._variableFxStack = new StackedAdditionStack();
    this._variableFxStackController = new VariableFxStackController();
    this._variableFxManagerUpdateId = FurnitureVisualization.VARIABLE_FX_MANAGER_UPDATE_ID_UNSET;
    this._variableFxOverlaySpriteIndex = -1;
    this._variableFxAnchorY = 0;
    this._variableFxAnchorX = 0;
  }
  updateVariableFxOverlay(e, t) {
    let r = this._variableFxStack;
    if (r == null || (!t && r.isCachedIdle)) return false;
    let a = this.getVariableFxOverlaySprite();
    if (a == null || (r.isEmpty && !a.visible) || (!t && r.isIdleInvisible && !a.visible)) return false;
    let s = a.updateId;
    this.applyVariableFxOverlaySpriteDefaults(a);
    if (!this.resolveVariableFxAnchor()) {
      let c = r.animate(a, 0);
      this.clearVariableFxOverlaySprite(a);
      return c || a.updateId !== s;
    }
    let o = t ? r.update(a, e, this._variableFxAnchorY) : r.animate(a, this._variableFxAnchorY);
    let d = t || o || a.updateId !== s;
    this.applyVariableFxOverlaySpriteDefaults(a);
    if (a.visible && a.asset != null && d) {
      a.offsetX += this._variableFxAnchorX;
    } else {
      if (!a.visible) {
        a.asset = null;
      }
    }
    return o || a.updateId !== s;
  }
  resolveVariableFxAnchor() {
    let e = false;
    let t = 0;
    let r = 0;
    let a = 0;
    let s = this._shadowLayerIndex >= 0 ? this._shadowLayerIndex : this._variableFxOverlaySpriteIndex;
    for (let o = 0; o < s; o++) {
      let d = this.getSprite(o);
      if (
        d == null ||
        !d.visible ||
        (d.asset == null && d.nativeTexture == null) ||
        d.alpha <= 0 ||
        d.width <= 0 ||
        d.height <= 0
      )
        continue;
      let c = Math.trunc(d.offsetX);
      let f = Math.trunc(c + d.width);
      if (e) {
        t = Math.min(t, c);
        r = Math.max(r, f);
        a = Math.min(a, Math.trunc(d.offsetY));
      } else {
        t = c;
        r = f;
        a = Math.trunc(d.offsetY);
        e = true;
      }
    }
    return e
      ? ((this._variableFxAnchorX = Math.round((t + r) / 2)),
        (this._variableFxAnchorY = a - FurnitureVisualization.VARIABLE_FX_STACK_GAP),
        true)
      : false;
  }
  applyVariableFxOverlaySpriteDefaults(e) {
    if (e != null) {
      e.objectType = this._type;
      e.assetName = FurnitureVisualization.VARIABLE_FX_ASSET_NAME;
      e.libraryAssetName = FurnitureVisualization.VARIABLE_FX_ASSET_NAME;
      e.assetPosture = "";
      e.tag = FurnitureVisualization.VARIABLE_FX_SPRITE_TAG;
      e.color = ColorData.DEFAULT_COLOR;
      e.blendMode = BlendMode.NORMAL;
      e.flipH = false;
      e.flipV = false;
      e.direction = this._direction;
      e.alphaTolerance = AlphaTolerance.MATCH_NOTHING;
      e.clickHandling = false;
      e.skipMouseHandling = true;
      e.filters = null;
      e.spriteType = RoomObjectSpriteType.DEFAULT;
      e.varyingDepth = false;
      e.planeId = 0;
      e.nativeTexture = null;
      e.renderScale = 1;
    }
  }
  clearVariableFxOverlaySprite(e) {
    if (e != null) {
      this.applyVariableFxOverlaySpriteDefaults(e);
      e.asset = null;
      e.visible = false;
      e.alpha = 0;
      e.offsetX = 0;
      e.offsetY = 0;
      e.relativeDepth = 0;
    }
  }
  getVariableFxOverlaySprite() {
    return this.getSprite(this._variableFxOverlaySpriteIndex);
  }
  getAdditionalSpriteCount(e) {
    return 1;
  }
  getFrameNumber(e, t) {
    return 0;
  }
  getPostureForAssetFile(e, t) {
    return null;
  }
  getAsset(e, t = -1) {
    return this.assetCollection?.getAsset(e) ?? null;
  }
  getSpriteAssetName(e, t) {
    if (this._data == null || t >= FurnitureVisualizationData.LAYER_NAMES.length) return "";
    let r = this._assetNames[t] ?? "";
    let a = this._assetNamesFrame[t] ?? false;
    if (r.length === 0) {
      r = this.getSpriteAssetNameWithoutFrame(e, t, true);
      a = this._cacheSize !== 1;
    }
    return a ? `${r}${this.getFrameNumber(e, t)}` : r;
  }
  getSpriteAssetNameWithoutFrame(e, t, r) {
    let a = r ? this._cacheSize : this.getSize(e);
    let s = a === 1;
    let o = t !== this._shadowLayerIndex ? (FurnitureVisualizationData.LAYER_NAMES[t] ?? "") : "sd";
    if (s) return `${this._type}${FurnitureVisualization.ICON_LAYER_ID}${o}`;
    let d = FurnitureVisualization._assetNameBuffer ?? new ByteStringBuffer();
    FurnitureVisualization._assetNameBuffer = d;
    d.length = 0;
    d.appendString(this._type);
    d.appendString(FurnitureVisualization.NAME_SEPARATOR);
    d.appendString(a);
    d.appendString(FurnitureVisualization.NAME_SEPARATOR);
    d.appendString(o);
    d.appendString(FurnitureVisualization.NAME_SEPARATOR);
    d.appendString(this.direction);
    d.appendString(FurnitureVisualization.NAME_SEPARATOR);
    let c = d.toString();
    if (r) {
      this._assetNames[t] = c;
      this._assetNamesFrame[t] = !s;
    }
    return c;
  }
  getSpriteTag(e, t, r) {
    if (this._spriteTags[r] != null) return this._spriteTags[r];
    let a = this._data?.getTag(e, t, r) ?? "";
    this._spriteTags[r] = a;
    return a;
  }
  getSpriteFilters(e, t, r) {
    return null;
  }
  getSpriteAlpha(e, t, r) {
    if (this._spriteAlphas[r] != null && !this._alphaChanged) return this._spriteAlphas[r];
    let a = FurnitureVisualization.toInt(
      Math.trunc(
        (this._data?.getAlpha(e, t, r) ?? LayerData.DEFAULT_ALPHA) * this.alphaMultiplier * this._wiredAlphaMultiplier,
      ),
    );
    this._spriteAlphas[r] = a;
    return a;
  }
  getSpriteColor(e, t, r) {
    if (this._spriteColors[t] != null) return this._spriteColors[t];
    let a = this._data?.getColor(e, t, r) ?? ColorData.DEFAULT_COLOR;
    this._spriteColors[t] = a;
    return a;
  }
  getSpriteXOffset(e, t, r) {
    if (this._spriteXOffsets[r] != null) return this._spriteXOffsets[r];
    let a = FurnitureVisualization.toInt(this._data?.getXOffset(e, t, r) ?? LayerData.DEFAULT_X_OFFSET);
    this._spriteXOffsets[r] = a;
    return a;
  }
  getSpriteYOffset(e, t, r) {
    if (r === this._shadowLayerIndex) return FurnitureVisualization.toInt(Math.ceil(this._shadowLiftAmount * (e / 2)));
    if (this._spriteYOffsets[r] != null) return this._spriteYOffsets[r];
    let a = FurnitureVisualization.toInt(this._data?.getYOffset(e, t, r) ?? LayerData.DEFAULT_Y_OFFSET);
    this._spriteYOffsets[r] = a;
    return a;
  }
  getSpriteMouseCapture(e, t, r) {
    if (this._spriteMouseCaptures[r] != null) return this._spriteMouseCaptures[r];
    let a = !(this._data?.getIgnoreMouse(e, t, r) ?? false);
    this._spriteMouseCaptures[r] = a;
    return a;
  }
  getSpriteInk(e, t, r) {
    if (this._spriteInks[r] != null) return this._spriteInks[r];
    let a = FurnitureVisualization.toInt(this._data?.getInk(e, t, r) ?? LayerData.DEFAULT_INK);
    this._spriteInks[r] = a;
    return a;
  }
  getSpriteZOffset(e, t, r) {
    if (this._spriteZOffsets[r] != null) return this._spriteZOffsets[r];
    let a = this._data?.getZOffset(e, t, r) ?? LayerData.DEFAULT_Z_OFFSET;
    this._spriteZOffsets[r] = a;
    return a;
  }
  getSpriteFlipH(e, t, r) {
    return false;
  }
  getSize(e) {
    return this._data?.getSize(e) ?? e;
  }
  get data() {
    return this._data;
  }
  set lookThrough(e) {
    if (this._lookThrough !== e) {
      this._lookThrough = e;
      this._lookThroughChanged = true;
    }
  }
  set filters(e) {
    this._filters = e;
    this._spriteFiltersChanged = true;
  }
  get filters() {
    return this._filters;
  }
  getLibraryAssetNameForSprite(e, t) {
    return e.libraryAssetName;
  }
  updateSpriteFilters(e, t, r) {
    if (t.blendMode === BlendMode.ADD) {
      t.filters = null;
      return;
    }
    let a = this.getSpriteFilters(e, this.direction, r);
    let s =
      r === this._shadowLayerIndex || FurnitureHighlightFilterFactory.usesCompositeSilhouette(this._wiredHighlightType)
        ? null
        : this._wiredHighlightFilters;
    if (!FurnitureVisualization.combinedListWillEqual(this._filters, s, a, t.filters)) {
      t.filters = FurnitureVisualization.combineFilters(this._filters, s, a);
    }
  }
  static combinedListWillEqual(e, t, r, a) {
    let s = (e?.length ?? 0) + (t?.length ?? 0) + (r?.length ?? 0);
    if (s === 0) return a == null || a.length === 0;
    if (a == null || a.length !== s) return false;
    let o = 0;
    for (let d of [e, t, r])
      if (d != null) {
        for (let c of d) if (c !== a[o++]) return false;
      }
    return true;
  }
  static combineFilters(e, t, r) {
    let a = [];
    for (let s of [e, t, r]) if (s != null) for (let o of s) a.push(o);
    return a.length === 0 ? null : a;
  }
  updateWiredHighlightComposite(e) {
    if (!FurnitureHighlightFilterFactory.usesCompositeSilhouette(this._wiredHighlightType)) {
      this._highlightComposite.clear(true);
      return;
    }
    let t = [];
    for (let s = 0; s < this.spriteCount; s++) {
      if (s === this._shadowLayerIndex || s === this._variableFxOverlaySpriteIndex) continue;
      let o = this.getSprite(s);
      if (!(
        o == null ||
        !o.visible ||
        (o.asset == null && o.nativeTexture == null) ||
        o.alpha <= 0 ||
        o.blendMode === BlendMode.ADD
      )) {
        t.push(o);
      }
    }
    let r = this.alphaMultiplier * this._wiredAlphaMultiplier;
    if (this._lookThrough) {
      r *= 0.2;
    }
    let a = Math.round(255 * Math.max(0, Math.min(1, r)));
    this._highlightComposite.update(t, this._wiredHighlightFilters, a, this._type, this.direction, false, e);
  }
  updateWiredHighlight(e) {
    let t = e.getNumber(RoomObjectVariableEnum.FURNITURE_WIRED_HIGHLIGHT_TYPE);
    let r = Number.isNaN(t) ? FurniHighlightType.OUTLINE : t | 0;
    let a = FurnitureHighlightFilterFactory.quantizeStrength(
      e.getNumber(RoomObjectVariableEnum.FURNITURE_WIRED_HIGHLIGHT_STRENGTH),
    );
    let s = e.getNumber(RoomObjectVariableEnum.FURNITURE_WIRED_HIGHLIGHT_COLOR);
    let o = Number.isNaN(s) ? 16777215 : (s | 0) & 16777215;
    if (!(r === this._wiredHighlightType && a === this._wiredHighlightStrength && o === this._wiredHighlightColor)) {
      if (r !== this._wiredHighlightType || o !== this._wiredHighlightColor) {
        this._wiredHighlightFilterCache = {};
      }
      this._wiredHighlightType = r;
      this._wiredHighlightStrength = a;
      this._wiredHighlightColor = o;
      this._wiredHighlightFilters = this.getCachedWiredHighlightFilters();
    }
  }
  getCachedWiredHighlightFilters() {
    if (this._wiredHighlightStrength === 0) return null;
    let e = String(this._wiredHighlightStrength);
    let t = this._wiredHighlightFilterCache[e];
    if (t == null) {
      t = FurnitureHighlightFilterFactory.create(
        this._wiredHighlightType,
        this._wiredHighlightColor,
        this._wiredHighlightStrength,
      );
      this._wiredHighlightFilterCache[e] = t;
    }
    return t;
  }
  get additionalSpriteCount() {
    return this._highlightComposite == null ? 0 : 1;
  }
  getAdditionalSprite(e) {
    return (e | 0) === 0 && this._highlightComposite != null ? this._highlightComposite.sprite : null;
  }
  resetSprite(e, t) {
    e.nativeTexture = null;
    e.asset = null;
    e.renderScale = 1;
    e.assetName = "";
    e.libraryAssetName = "";
    e.assetPosture = "";
    e.assetGesture = "";
    e.alpha = 0;
    e.tag = "";
    e.flipH = false;
    e.flipV = false;
    e.offsetX = 0;
    e.offsetY = 0;
    e.relativeDepth = 0;
    e.clickHandling = false;
    e.filters = null;
    if (this._alphaChanged) {
      delete this._spriteAlphas[t];
    }
  }
  updateAssetAndSpriteCache(e, t) {
    if (this._cacheDirection !== t || this._cacheScale !== e) {
      this._assetNames = [];
      this._assetNamesFrame = [];
      this._spriteTags = [];
      this._spriteAlphas = [];
      this._spriteColors = [];
      this._spriteXOffsets = [];
      this._spriteYOffsets = [];
      this._spriteZOffsets = [];
      this._spriteMouseCaptures = [];
      this._spriteInks = [];
      this._cacheDirection = t;
      this._cacheScale = e;
      this._cacheSize = this.getSize(e);
      if (this._data != null) {
        this.updateLayerCount(this._data.getLayerCount(e) + this.getAdditionalSpriteCount(e), e);
      }
    }
  }
};
