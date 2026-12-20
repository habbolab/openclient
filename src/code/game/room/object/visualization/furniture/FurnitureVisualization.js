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
  set forcedScale(forcedScale) {
    if (forcedScale !== this._forcedScale) {
      this._forcedScale = forcedScale;
      this._visualizationScale = -1;
    }
  }
  get direction() {
    return this._direction;
  }
  set direction(direction) {
    this._direction = direction;
  }
  get type() {
    return this._type;
  }
  set roomData(roomData) {
    this._roomData = roomData;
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
  initialize(data) {
    this.reset();
    return data instanceof FurnitureVisualizationData
      ? ((this._data = data), (this._type = data.getType()), true)
      : false;
  }
  update(roomGeometry, t, r, a) {
    if (roomGeometry == null || t < this.lastUpdateTime + FurnitureVisualization.UPDATE_INTERVAL_MS) return;
    this.lastUpdateTime += FurnitureVisualization.UPDATE_INTERVAL_MS;
    if (this.lastUpdateTime + FurnitureVisualization.UPDATE_INTERVAL_MS < t) {
      this.lastUpdateTime = t - FurnitureVisualization.UPDATE_INTERVAL_MS;
    }
    let forcedScale = this._forcedScale ?? roomGeometry.scale;
    let o = roomGeometry.scale / forcedScale;
    let d = o !== this._spriteRenderScale;
    this._spriteRenderScale = o;
    if (this.updateObject(forcedScale, roomGeometry.direction.x)) {
      d = true;
    }
    if (this.updateModel(forcedScale)) {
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
      this._updatedLayers |= this.updateAnimation(forcedScale);
    } else {
      c = this.updateAnimation(forcedScale) | this._updatedLayers;
      this._updatedLayers = 0;
    }
    let f = d || c !== 0;
    if (f) {
      this.updateSprites(forcedScale, d, c);
      this.updateWiredHighlightComposite(c !== 0);
      this._visualizationScale = forcedScale;
      this.increaseUpdateId();
    }
    if (this.updateVariableFxOverlay(forcedScale, f)) {
      this.increaseUpdateId();
    }
  }
  updateSprites(e, t, r) {
    if (this.layerCount !== this.spriteCount) {
      this.createSprites(this.layerCount);
    }
    if (t) for (let i = this.spriteCount - 1; i >= 0; i--) this.updateSprite(e, i);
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
    let spriteAssetName = this.getSpriteAssetName(e, t);
    let sprite = this.getSprite(t);
    if (sprite != null) {
      if (spriteAssetName != null && spriteAssetName !== "") {
        let asset = this.getAsset(spriteAssetName, t);
        let nativeTexture = asset?.nativeTexture ?? null;
        let d = nativeTexture == null ? asset?.asset?.content : null;
        if (asset != null && (nativeTexture != null || d != null)) {
          sprite.visible = true;
          sprite.objectType = this._type;
          sprite.skipMouseHandling = this._wiredClickThrough;
          sprite.renderScale = this._spriteRenderScale;
          sprite.nativeTexture = nativeTexture;
          sprite.asset = d;
          sprite.flipH = asset.flipH;
          sprite.flipV = asset.flipV;
          sprite.direction = this.direction;
          let c = 0;
          if (t !== this._shadowLayerIndex) {
            sprite.tag = this.getSpriteTag(e, this.direction, t);
            sprite.alpha = this.getSpriteAlpha(e, this.direction, t);
            sprite.color = this.getSpriteColor(e, t, this._selectedColor);
            sprite.offsetX = Math.round(
              (asset.offsetX + this.getSpriteXOffset(e, this.direction, t)) * this._spriteRenderScale,
            );
            sprite.offsetY = Math.round(
              (asset.offsetY + this.getSpriteYOffset(e, this.direction, t)) * this._spriteRenderScale,
            );
            sprite.alphaTolerance = this.getSpriteMouseCapture(e, this.direction, t)
              ? AlphaTolerance.MATCH_OPAQUE_PIXELS
              : AlphaTolerance.MATCH_NOTHING;
            sprite.blendMode = this.getBlendMode(this.getSpriteInk(e, this.direction, t));
            if (this.getSpriteFlipH(e, this.direction, t)) {
              sprite.flipH = !sprite.flipH;
            }
            if (this._invisibleLayerHidden && sprite.tag === "invisible") {
              sprite.alpha = 0;
              sprite.alphaTolerance = AlphaTolerance.MATCH_NOTHING;
            }
            c = this.getSpriteZOffset(e, this.direction, t) - t * 0.001;
          } else {
            sprite.offsetX = Math.round(asset.offsetX * this._spriteRenderScale);
            sprite.offsetY = Math.round(
              (asset.offsetY + this.getSpriteYOffset(e, this.direction, t)) * this._spriteRenderScale,
            );
            sprite.alpha = Math.trunc(48 * this.alphaMultiplier * this._wiredAlphaMultiplier);
            sprite.alphaTolerance = AlphaTolerance.MATCH_NOTHING;
            c = 1;
          }
          if (this._lookThrough) {
            sprite.alpha = Math.trunc(sprite.alpha * 0.2);
          }
          sprite.relativeDepth = c * FurnitureVisualization._rebe909a74c4d45;
          sprite.assetName = asset.assetName;
          sprite.libraryAssetName = this.getLibraryAssetNameForSprite(asset, sprite);
          sprite.assetPosture = this.getPostureForAssetFile(e, asset.libraryAssetName) ?? "";
          sprite.clickHandling = this._clickHandling && !this._wiredClickThrough;
          this.updateSpriteFilters(e, sprite, t);
          return;
        }
      }
      this.resetSprite(sprite, t);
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
  updateObject(visualizationScale, geometryDirection) {
    let object = this.object;
    let direction = object?.getDirection();
    if (object == null || direction == null) return false;
    if (
      this._objectUpdateId !== object.getUpdateID() ||
      visualizationScale !== this._visualizationScale ||
      geometryDirection !== this._geometryDirection
    ) {
      let s = direction.x - (geometryDirection + 135);
      s = ((s % 360) + 360) % 360;
      if (this._data != null) {
        this.direction = this._data.getDirectionValue(visualizationScale, s);
      }
      this._objectUpdateId = object.getUpdateID();
      this._geometryDirection = geometryDirection;
      this._visualizationScale = visualizationScale;
      this.updateAssetAndSpriteCache(visualizationScale, this.direction);
      return true;
    }
    return false;
  }
  updateModel(e) {
    let model = this.object?.getModel();
    if (model == null) return false;
    let variableFxVisualizationManagerUpdateId = this.getVariableFxVisualizationManagerUpdateId();
    let updateID = model.getUpdateID();
    let s = this._modelUpdateId !== updateID;
    let o = variableFxVisualizationManagerUpdateId !== this._variableFxManagerUpdateId;
    if (s || o) {
      if (s) {
        this._selectedColor = model.getNumber(RoomObjectVariableEnum.FURNITURE_COLOR);
        let c = model.getNumber(RoomObjectVariableEnum.FURNITURE_ALPHA_MULTIPLIER);
        if (Number.isNaN(c)) {
          c = 1;
        }
        if (c !== this.alphaMultiplier) {
          this.alphaMultiplier = c;
          this._alphaChanged = true;
        }
        let f = model.getNumber(RoomObjectVariableEnum.FURNITURE_WIRED_TRANSPARENCY);
        if (Number.isNaN(f)) {
          f = 0;
        }
        f = Math.max(0, Math.min(100, f));
        let l = 1 - f / 100;
        if (l !== this._wiredAlphaMultiplier) {
          this._wiredAlphaMultiplier = l;
          this._alphaChanged = true;
        }
        this._wiredClickThrough = model.getNumber(RoomObjectVariableEnum.FURNITURE_WIRED_CLICK_THROUGH) > 0;
        this.updateWiredHighlight(model);
        let b = model.getNumber(RoomObjectVariableEnum.FURNITURE_INVISIBLE_LAYER) > 0;
        if (b !== this._invisibleLayerHidden) {
          this._invisibleLayerHidden = b;
          this._alphaChanged = true;
        }
        this._clickUrl = this.getAdClickUrl(model);
        this._clickHandling = this._clickUrl != null && this._clickUrl !== "" && this._clickUrl.startsWith("http");
        this._shadowLiftAmount = model.getNumber(RoomObjectVariableEnum.FURNITURE_LIFT_AMOUNT);
      }
      let d = this.reconcileVariableFxStatuses(
        TypeCast.as({
          value: model.getObject(RoomObjectVariableEnum.VARIABLE_FX_STATUSES),
          classType: VariableFxStatusModelData,
        }),
      );
      this._variableFxManagerUpdateId = variableFxVisualizationManagerUpdateId;
      this._modelUpdateId = updateID;
      return d || s;
    }
    return false;
  }
  getAdClickUrl(roomObjectModel) {
    return roomObjectModel.getString(RoomObjectVariableEnum.FURNITURE_AD_URL);
  }
  updateAnimation(e) {
    return 0;
  }
  updateLayerCount(layerCount, t) {
    let additionalSpriteCount = this.getAdditionalSpriteCount(t);
    this.layerCount = layerCount;
    this._shadowLayerIndex = additionalSpriteCount > 0 ? layerCount - additionalSpriteCount : -1;
    this.reserveVariableFxOverlaySprite();
  }
  reserveVariableFxOverlaySprite() {
    this._variableFxOverlaySpriteIndex = this._shadowLayerIndex >= 0 ? this._shadowLayerIndex + 1 : this.layerCount;
    this.layerCount++;
  }
  getVariableFxVisualizationManagerUpdateId() {
    return this._roomData?.variableFxVisualizationManager?.updateId ?? -1;
  }
  reconcileVariableFxStatuses(variableFxStatusModelData) {
    this._variableFxStack ??= new StackedAdditionStack();
    this._variableFxStackController ??= new VariableFxStackController();
    return this._variableFxStackController.reconcile(
      variableFxStatusModelData,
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
    let variableFxStack = this._variableFxStack;
    if (variableFxStack == null || (!t && variableFxStack.isCachedIdle)) return false;
    let variableFxOverlaySprite = this.getVariableFxOverlaySprite();
    if (
      variableFxOverlaySprite == null ||
      (variableFxStack.isEmpty && !variableFxOverlaySprite.visible) ||
      (!t && variableFxStack.isIdleInvisible && !variableFxOverlaySprite.visible)
    )
      return false;
    let updateId = variableFxOverlaySprite.updateId;
    this.applyVariableFxOverlaySpriteDefaults(variableFxOverlaySprite);
    if (!this.resolveVariableFxAnchor()) {
      let c = variableFxStack.animate(variableFxOverlaySprite, 0);
      this.clearVariableFxOverlaySprite(variableFxOverlaySprite);
      return c || variableFxOverlaySprite.updateId !== updateId;
    }
    let o = t
      ? variableFxStack.update(variableFxOverlaySprite, e, this._variableFxAnchorY)
      : variableFxStack.animate(variableFxOverlaySprite, this._variableFxAnchorY);
    let d = t || o || variableFxOverlaySprite.updateId !== updateId;
    this.applyVariableFxOverlaySpriteDefaults(variableFxOverlaySprite);
    if (variableFxOverlaySprite.visible && variableFxOverlaySprite.asset != null && d) {
      variableFxOverlaySprite.offsetX += this._variableFxAnchorX;
    } else {
      if (!variableFxOverlaySprite.visible) {
        variableFxOverlaySprite.asset = null;
      }
    }
    return o || variableFxOverlaySprite.updateId !== updateId;
  }
  resolveVariableFxAnchor() {
    let e = false;
    let t = 0;
    let r = 0;
    let a = 0;
    let s = this._shadowLayerIndex >= 0 ? this._shadowLayerIndex : this._variableFxOverlaySpriteIndex;
    for (let i = 0; i < s; i++) {
      let sprite = this.getSprite(i);
      if (
        sprite == null ||
        !sprite.visible ||
        (sprite.asset == null && sprite.nativeTexture == null) ||
        sprite.alpha <= 0 ||
        sprite.width <= 0 ||
        sprite.height <= 0
      )
        continue;
      let c = Math.trunc(sprite.offsetX);
      let f = Math.trunc(c + sprite.width);
      if (e) {
        t = Math.min(t, c);
        r = Math.max(r, f);
        a = Math.min(a, Math.trunc(sprite.offsetY));
      } else {
        t = c;
        r = f;
        a = Math.trunc(sprite.offsetY);
        e = true;
      }
    }
    return e
      ? ((this._variableFxAnchorX = Math.round((t + r) / 2)),
        (this._variableFxAnchorY = a - FurnitureVisualization.VARIABLE_FX_STACK_GAP),
        true)
      : false;
  }
  applyVariableFxOverlaySpriteDefaults(roomObjectSprite) {
    if (roomObjectSprite != null) {
      roomObjectSprite.objectType = this._type;
      roomObjectSprite.assetName = FurnitureVisualization.VARIABLE_FX_ASSET_NAME;
      roomObjectSprite.libraryAssetName = FurnitureVisualization.VARIABLE_FX_ASSET_NAME;
      roomObjectSprite.assetPosture = "";
      roomObjectSprite.tag = FurnitureVisualization.VARIABLE_FX_SPRITE_TAG;
      roomObjectSprite.color = ColorData.DEFAULT_COLOR;
      roomObjectSprite.blendMode = BlendMode.NORMAL;
      roomObjectSprite.flipH = false;
      roomObjectSprite.flipV = false;
      roomObjectSprite.direction = this._direction;
      roomObjectSprite.alphaTolerance = AlphaTolerance.MATCH_NOTHING;
      roomObjectSprite.clickHandling = false;
      roomObjectSprite.skipMouseHandling = true;
      roomObjectSprite.filters = null;
      roomObjectSprite.spriteType = RoomObjectSpriteType.DEFAULT;
      roomObjectSprite.varyingDepth = false;
      roomObjectSprite.planeId = 0;
      roomObjectSprite.nativeTexture = null;
      roomObjectSprite.renderScale = 1;
    }
  }
  clearVariableFxOverlaySprite(roomObjectSprite) {
    if (roomObjectSprite != null) {
      this.applyVariableFxOverlaySpriteDefaults(roomObjectSprite);
      roomObjectSprite.asset = null;
      roomObjectSprite.visible = false;
      roomObjectSprite.alpha = 0;
      roomObjectSprite.offsetX = 0;
      roomObjectSprite.offsetY = 0;
      roomObjectSprite.relativeDepth = 0;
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
    let assetNameBuffer = FurnitureVisualization._assetNameBuffer ?? new ByteStringBuffer();
    FurnitureVisualization._assetNameBuffer = assetNameBuffer;
    assetNameBuffer.length = 0;
    assetNameBuffer.appendString(this._type);
    assetNameBuffer.appendString(FurnitureVisualization.NAME_SEPARATOR);
    assetNameBuffer.appendString(a);
    assetNameBuffer.appendString(FurnitureVisualization.NAME_SEPARATOR);
    assetNameBuffer.appendString(o);
    assetNameBuffer.appendString(FurnitureVisualization.NAME_SEPARATOR);
    assetNameBuffer.appendString(this.direction);
    assetNameBuffer.appendString(FurnitureVisualization.NAME_SEPARATOR);
    let c = assetNameBuffer.toString();
    if (r) {
      this._assetNames[t] = c;
      this._assetNamesFrame[t] = !s;
    }
    return c;
  }
  getSpriteTag(e, t, r) {
    if (this._spriteTags[r] != null) return this._spriteTags[r];
    let tag = this._data?.getTag(e, t, r) ?? "";
    this._spriteTags[r] = tag;
    return tag;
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
    let color = this._data?.getColor(e, t, r) ?? ColorData.DEFAULT_COLOR;
    this._spriteColors[t] = color;
    return color;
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
    let zOffset = this._data?.getZOffset(e, t, r) ?? LayerData.DEFAULT_Z_OFFSET;
    this._spriteZOffsets[r] = zOffset;
    return zOffset;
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
  set lookThrough(lookThrough) {
    if (this._lookThrough !== lookThrough) {
      this._lookThrough = lookThrough;
      this._lookThroughChanged = true;
    }
  }
  set filters(filters) {
    this._filters = filters;
    this._spriteFiltersChanged = true;
  }
  get filters() {
    return this._filters;
  }
  getLibraryAssetNameForSprite(graphicAsset, roomObjectSprite) {
    return graphicAsset.libraryAssetName;
  }
  updateSpriteFilters(e, roomObjectSprite, r) {
    if (roomObjectSprite.blendMode === BlendMode.ADD) {
      roomObjectSprite.filters = null;
      return;
    }
    let spriteFilters = this.getSpriteFilters(e, this.direction, r);
    let s =
      r === this._shadowLayerIndex || FurnitureHighlightFilterFactory.usesCompositeSilhouette(this._wiredHighlightType)
        ? null
        : this._wiredHighlightFilters;
    if (!FurnitureVisualization.combinedListWillEqual(this._filters, s, spriteFilters, roomObjectSprite.filters)) {
      roomObjectSprite.filters = FurnitureVisualization.combineFilters(this._filters, s, spriteFilters);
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
    for (let i = 0; i < this.spriteCount; i++) {
      if (i === this._shadowLayerIndex || i === this._variableFxOverlaySpriteIndex) continue;
      let sprite = this.getSprite(i);
      if (!(
        sprite == null ||
        !sprite.visible ||
        (sprite.asset == null && sprite.nativeTexture == null) ||
        sprite.alpha <= 0 ||
        sprite.blendMode === BlendMode.ADD
      )) {
        t.push(sprite);
      }
    }
    let r = this.alphaMultiplier * this._wiredAlphaMultiplier;
    if (this._lookThrough) {
      r *= 0.2;
    }
    let a = Math.round(255 * Math.max(0, Math.min(1, r)));
    this._highlightComposite.update(t, this._wiredHighlightFilters, a, this._type, this.direction, false, e);
  }
  updateWiredHighlight(roomObjectModel) {
    let number = roomObjectModel.getNumber(RoomObjectVariableEnum.FURNITURE_WIRED_HIGHLIGHT_TYPE);
    let r = Number.isNaN(number) ? FurniHighlightType.OUTLINE : number | 0;
    let a = FurnitureHighlightFilterFactory.quantizeStrength(
      roomObjectModel.getNumber(RoomObjectVariableEnum.FURNITURE_WIRED_HIGHLIGHT_STRENGTH),
    );
    let number2 = roomObjectModel.getNumber(RoomObjectVariableEnum.FURNITURE_WIRED_HIGHLIGHT_COLOR);
    let o = Number.isNaN(number2) ? 16777215 : (number2 | 0) & 16777215;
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
  resetSprite(roomObjectSprite, t) {
    roomObjectSprite.nativeTexture = null;
    roomObjectSprite.asset = null;
    roomObjectSprite.renderScale = 1;
    roomObjectSprite.assetName = "";
    roomObjectSprite.libraryAssetName = "";
    roomObjectSprite.assetPosture = "";
    roomObjectSprite.assetGesture = "";
    roomObjectSprite.alpha = 0;
    roomObjectSprite.tag = "";
    roomObjectSprite.flipH = false;
    roomObjectSprite.flipV = false;
    roomObjectSprite.offsetX = 0;
    roomObjectSprite.offsetY = 0;
    roomObjectSprite.relativeDepth = 0;
    roomObjectSprite.clickHandling = false;
    roomObjectSprite.filters = null;
    if (this._alphaChanged) {
      delete this._spriteAlphas[t];
    }
  }
  updateAssetAndSpriteCache(cacheScale, cacheDirection) {
    if (this._cacheDirection !== cacheDirection || this._cacheScale !== cacheScale) {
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
      this._cacheDirection = cacheDirection;
      this._cacheScale = cacheScale;
      this._cacheSize = this.getSize(cacheScale);
      if (this._data != null) {
        this.updateLayerCount(
          this._data.getLayerCount(cacheScale) + this.getAdditionalSpriteCount(cacheScale),
          cacheScale,
        );
      }
    }
  }
};
