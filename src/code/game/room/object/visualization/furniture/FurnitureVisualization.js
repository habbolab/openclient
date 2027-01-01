var FurnitureVisualization = class FurnitureVisualization extends RoomObjectSpriteVisualization {
  static {
    __name(this, "FurnitureVisualization");
  }
  static Z_MULTIPLIER = new FlashColorMatrixFilter([
    0.92, 0, 0, 0, 80, 0, 0.92, 0, 0, 80, 0, 0, 0.92, 0, 80, 0, 0, 0, 0.92, 0,
  ]);
  static RELATIVE_DEPTH_MULTIPLIER = Math.sqrt(0.5);
  static UPDATE_INTERVAL_MS = 41;
  static VARIABLE_FX_SPRITE_TAG = "variable_fx";
  static VARIABLE_FX_ASSET_NAME = "variable_fx_stack";
  static VARIABLE_FX_STACK_LAYER = 0;
  static VARIABLE_FX_STACK_GAP = 4;
  static VARIABLE_FX_MANAGER_UPDATE_ID_UNSET = -2;
  static _assetNameBuffer = null;
  static toInt(value) {
    return Number.isFinite(value) ? value | 0 : 0;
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
  _isQuickSpriteUpdate = false;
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
  update(roomGeometry, time, needsUpdate, skipUpdate) {
    if (
      roomGeometry == null ||
      (time < this.lastUpdateTime && (this.lastUpdateTime = time - FurnitureVisualization.UPDATE_INTERVAL_MS),
      time < this.lastUpdateTime + FurnitureVisualization.UPDATE_INTERVAL_MS)
    )
      return;
    this.lastUpdateTime += FurnitureVisualization.UPDATE_INTERVAL_MS;
    if (this.lastUpdateTime + FurnitureVisualization.UPDATE_INTERVAL_MS < time) {
      this.lastUpdateTime = time - FurnitureVisualization.UPDATE_INTERVAL_MS;
    }
    let forcedScale = this._forcedScale ?? roomGeometry.scale;
    let renderScale = roomGeometry.scale / forcedScale;
    let renderScaleChanged = renderScale !== this._spriteRenderScale;
    this._spriteRenderScale = renderScale;
    let objectChanged = this.updateObject(forcedScale, roomGeometry.direction.x);
    let modelChanged = this.updateModel(forcedScale);
    let hasSpriteStateChange =
      renderScaleChanged || modelChanged || this._lookThroughChanged || this._spriteFiltersChanged;
    let spritesChanged = objectChanged || hasSpriteStateChange;
    this._lookThroughChanged = false;
    this._spriteFiltersChanged = false;
    let animatedLayers = 0;
    if (skipUpdate && this._updatedLayers === 0) {
      this._updatedLayers |= this.updateAnimation(forcedScale);
    } else {
      animatedLayers = this.updateAnimation(forcedScale) | this._updatedLayers;
      this._updatedLayers = 0;
    }
    let updateNeeded = spritesChanged || animatedLayers !== 0;
    if (updateNeeded) {
      this._isQuickSpriteUpdate =
        objectChanged &&
        !hasSpriteStateChange &&
        this._filters == null &&
        this._wiredHighlightStrength === 0 &&
        this.isExactVisualizationClass();
      try {
        this.updateSprites(forcedScale, spritesChanged, animatedLayers);
      } finally {
        this._isQuickSpriteUpdate = false;
      }
      this.updateWiredHighlightComposite(animatedLayers !== 0);
      this._visualizationScale = forcedScale;
      this.increaseUpdateId();
    }
    if (this.updateVariableFxOverlay(forcedScale, updateNeeded)) {
      this.increaseUpdateId();
    }
  }
  isExactVisualizationClass() {
    return this.constructor === FurnitureVisualization;
  }
  updateSprites(scale, updateAll, animatedLayers) {
    if (this.layerCount !== this.spriteCount) {
      this.createSprites(this.layerCount);
    }
    if (updateAll) for (let i = this.spriteCount - 1; i >= 0; i--) this.updateSprite(scale, i);
    else {
      let layerIndex = 0;
      for (; animatedLayers > 0;) {
        if ((animatedLayers & 1) !== 0) {
          this.updateSprite(scale, layerIndex);
        }
        layerIndex++;
        animatedLayers >>= 1;
      }
    }
    this._alphaChanged = false;
  }
  updateSprite(scale, layerId) {
    if (layerId === this._variableFxOverlaySpriteIndex) {
      this.clearVariableFxOverlaySprite(this.getSprite(layerId));
      return;
    }
    let spriteAssetName = this.getSpriteAssetName(scale, layerId);
    let sprite = this.getSprite(layerId);
    if (sprite != null) {
      if (spriteAssetName != null && spriteAssetName !== "") {
        let asset = this.getAsset(spriteAssetName, layerId);
        let nativeTexture = asset?.nativeTexture ?? null;
        let assetContent = nativeTexture == null ? asset?.asset?.content : null;
        if (asset != null && (nativeTexture != null || assetContent != null)) {
          let assetNameEntry = this._assetNames[layerId];
          if (
            this._isQuickSpriteUpdate &&
            assetNameEntry?.spriteId === sprite.instanceId &&
            assetNameEntry.updateId === sprite.updateId &&
            nativeTexture != null &&
            sprite.nativeTexture === nativeTexture &&
            !nativeTexture.destroyed &&
            sprite.flipH === asset.flipH &&
            sprite.flipV === asset.flipV
          ) {
            let xOffset =
              layerId === this._shadowLayerIndex ? 0 : this.getSpriteXOffset(scale, this.direction, layerId);
            sprite.offsetX = Math.round((asset.offsetX + xOffset) * this._spriteRenderScale);
            sprite.offsetY = Math.round(
              (asset.offsetY + this.getSpriteYOffset(scale, this.direction, layerId)) * this._spriteRenderScale,
            );
            sprite.assetName = asset.assetName;
            sprite.libraryAssetName = asset.libraryAssetName;
            sprite.assetPosture = "";
            sprite.direction = this.direction;
            sprite.objectType = this._type;
            assetNameEntry.updateId = sprite.updateId;
            return;
          }
          sprite.visible = true;
          sprite.objectType = this._type;
          sprite.skipMouseHandling = this._wiredClickThrough;
          sprite.renderScale = this._spriteRenderScale;
          sprite.nativeTexture = nativeTexture;
          sprite.asset = assetContent;
          sprite.flipH = asset.flipH;
          sprite.flipV = asset.flipV;
          sprite.direction = this.direction;
          let depth = 0;
          if (layerId !== this._shadowLayerIndex) {
            sprite.tag = this.getSpriteTag(scale, this.direction, layerId);
            sprite.alpha = this.getSpriteAlpha(scale, this.direction, layerId);
            sprite.color = this.getSpriteColor(scale, layerId, this._selectedColor);
            sprite.offsetX = Math.round(
              (asset.offsetX + this.getSpriteXOffset(scale, this.direction, layerId)) * this._spriteRenderScale,
            );
            sprite.offsetY = Math.round(
              (asset.offsetY + this.getSpriteYOffset(scale, this.direction, layerId)) * this._spriteRenderScale,
            );
            sprite.alphaTolerance = this.getSpriteMouseCapture(scale, this.direction, layerId)
              ? AlphaTolerance.MATCH_OPAQUE_PIXELS
              : AlphaTolerance.MATCH_NOTHING;
            sprite.blendMode = this.getBlendMode(this.getSpriteInk(scale, this.direction, layerId));
            if (this.getSpriteFlipH(scale, this.direction, layerId)) {
              sprite.flipH = !sprite.flipH;
            }
            if (this._invisibleLayerHidden && sprite.tag === "invisible") {
              sprite.alpha = 0;
              sprite.alphaTolerance = AlphaTolerance.MATCH_NOTHING;
            }
            depth = this.getSpriteZOffset(scale, this.direction, layerId) - layerId * 0.001;
          } else {
            sprite.offsetX = Math.round(asset.offsetX * this._spriteRenderScale);
            sprite.offsetY = Math.round(
              (asset.offsetY + this.getSpriteYOffset(scale, this.direction, layerId)) * this._spriteRenderScale,
            );
            sprite.alpha = Math.trunc(48 * this.alphaMultiplier * this._wiredAlphaMultiplier);
            sprite.alphaTolerance = AlphaTolerance.MATCH_NOTHING;
            depth = 1;
          }
          if (this._lookThrough) {
            sprite.alpha = Math.trunc(sprite.alpha * 0.2);
          }
          sprite.relativeDepth = depth * FurnitureVisualization.RELATIVE_DEPTH_MULTIPLIER;
          sprite.assetName = asset.assetName;
          sprite.libraryAssetName = this.getLibraryAssetNameForSprite(asset, sprite);
          sprite.assetPosture = this.getPostureForAssetFile(scale, asset.libraryAssetName) ?? "";
          sprite.clickHandling = this._clickHandling && !this._wiredClickThrough;
          this.updateSpriteFilters(scale, sprite, layerId);
          if (assetNameEntry != null) {
            assetNameEntry.spriteId = sprite.instanceId;
            assetNameEntry.updateId = sprite.updateId;
          }
          return;
        }
      }
      this.resetSprite(sprite, layerId);
    }
  }
  getBlendMode(ink) {
    switch (ink) {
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
      let relativeDirection = direction.x - (geometryDirection + 135);
      relativeDirection = ((relativeDirection % 360) + 360) % 360;
      if (this._data != null) {
        this.direction = this._data.getDirectionValue(visualizationScale, relativeDirection);
      }
      this._objectUpdateId = object.getUpdateID();
      this._geometryDirection = geometryDirection;
      this._visualizationScale = visualizationScale;
      this.updateAssetAndSpriteCache(visualizationScale, this.direction);
      return true;
    }
    return false;
  }
  updateModel(scale) {
    let model = this.object?.getModel();
    if (model == null) return false;
    let variableFxVisualizationManagerUpdateId = this.getVariableFxVisualizationManagerUpdateId();
    let updateID = model.getUpdateID();
    let modelChanged = this._modelUpdateId !== updateID;
    let variableFxManagerChanged = variableFxVisualizationManagerUpdateId !== this._variableFxManagerUpdateId;
    if (modelChanged || variableFxManagerChanged) {
      if (modelChanged) {
        this._selectedColor = model.getNumber(RoomObjectVariableEnum.FURNITURE_COLOR);
        let alphaMultiplier = model.getNumber(RoomObjectVariableEnum.FURNITURE_ALPHA_MULTIPLIER);
        if (Number.isNaN(alphaMultiplier)) {
          alphaMultiplier = 1;
        }
        if (alphaMultiplier !== this.alphaMultiplier) {
          this.alphaMultiplier = alphaMultiplier;
          this._alphaChanged = true;
        }
        let wiredTransparency = model.getNumber(RoomObjectVariableEnum.FURNITURE_WIRED_TRANSPARENCY);
        if (Number.isNaN(wiredTransparency)) {
          wiredTransparency = 0;
        }
        wiredTransparency = Math.max(0, Math.min(100, wiredTransparency));
        let wiredAlphaMultiplier = 1 - wiredTransparency / 100;
        if (wiredAlphaMultiplier !== this._wiredAlphaMultiplier) {
          this._wiredAlphaMultiplier = wiredAlphaMultiplier;
          this._alphaChanged = true;
        }
        this._wiredClickThrough = model.getNumber(RoomObjectVariableEnum.FURNITURE_WIRED_CLICK_THROUGH) > 0;
        this.updateWiredHighlight(model);
        let invisibleLayerHidden = model.getNumber(RoomObjectVariableEnum.FURNITURE_INVISIBLE_LAYER) > 0;
        if (invisibleLayerHidden !== this._invisibleLayerHidden) {
          this._invisibleLayerHidden = invisibleLayerHidden;
          this._alphaChanged = true;
        }
        this._clickUrl = this.getAdClickUrl(model);
        this._clickHandling = this._clickUrl != null && this._clickUrl !== "" && this._clickUrl.startsWith("http");
        this._shadowLiftAmount = model.getNumber(RoomObjectVariableEnum.FURNITURE_LIFT_AMOUNT);
      }
      let variableFxStatusesChanged = this.reconcileVariableFxStatuses(
        TypeCast.as({
          value: model.getObject(RoomObjectVariableEnum.VARIABLE_FX_STATUSES),
          classType: VariableFxStatusModelData,
        }),
      );
      this._variableFxManagerUpdateId = variableFxVisualizationManagerUpdateId;
      this._modelUpdateId = updateID;
      return variableFxStatusesChanged || modelChanged;
    }
    return false;
  }
  getAdClickUrl(roomObjectModel) {
    return roomObjectModel.getString(RoomObjectVariableEnum.FURNITURE_AD_URL);
  }
  updateAnimation(scale) {
    return 0;
  }
  updateLayerCount(layerCount, scale) {
    let additionalSpriteCount = this.getAdditionalSpriteCount(scale);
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
  updateVariableFxOverlay(scale, updated) {
    let variableFxStack = this._variableFxStack;
    if (variableFxStack == null || (!updated && variableFxStack.isCachedIdle)) return false;
    let variableFxOverlaySprite = this.getVariableFxOverlaySprite();
    if (
      variableFxOverlaySprite == null ||
      (variableFxStack.isEmpty && !variableFxOverlaySprite.visible) ||
      (!updated && variableFxStack.isIdleInvisible && !variableFxOverlaySprite.visible)
    )
      return false;
    let updateId = variableFxOverlaySprite.updateId;
    this.applyVariableFxOverlaySpriteDefaults(variableFxOverlaySprite);
    if (!this.resolveVariableFxAnchor()) {
      let animated = variableFxStack.animate(variableFxOverlaySprite, 0);
      this.clearVariableFxOverlaySprite(variableFxOverlaySprite);
      return animated || variableFxOverlaySprite.updateId !== updateId;
    }
    let stackChanged = updated
      ? variableFxStack.update(variableFxOverlaySprite, scale, this._variableFxAnchorY)
      : variableFxStack.animate(variableFxOverlaySprite, this._variableFxAnchorY);
    let changed = updated || stackChanged || variableFxOverlaySprite.updateId !== updateId;
    this.applyVariableFxOverlaySpriteDefaults(variableFxOverlaySprite);
    if (variableFxOverlaySprite.visible && variableFxOverlaySprite.asset != null && changed) {
      variableFxOverlaySprite.offsetX += this._variableFxAnchorX;
    } else {
      if (!variableFxOverlaySprite.visible) {
        variableFxOverlaySprite.asset = null;
      }
    }
    return stackChanged || variableFxOverlaySprite.updateId !== updateId;
  }
  resolveVariableFxAnchor() {
    let found = false;
    let minX = 0;
    let maxX = 0;
    let minY = 0;
    let layerLimit = this._shadowLayerIndex >= 0 ? this._shadowLayerIndex : this._variableFxOverlaySpriteIndex;
    for (let i = 0; i < layerLimit; i++) {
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
      let left = Math.trunc(sprite.offsetX);
      let right = Math.trunc(left + sprite.width);
      if (found) {
        minX = Math.min(minX, left);
        maxX = Math.max(maxX, right);
        minY = Math.min(minY, Math.trunc(sprite.offsetY));
      } else {
        minX = left;
        maxX = right;
        minY = Math.trunc(sprite.offsetY);
        found = true;
      }
    }
    return found
      ? ((this._variableFxAnchorX = Math.round((minX + maxX) / 2)),
        (this._variableFxAnchorY = minY - FurnitureVisualization.VARIABLE_FX_STACK_GAP),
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
  getAdditionalSpriteCount(scale) {
    return 1;
  }
  getFrameNumber(scale, layerId) {
    return 0;
  }
  getPostureForAssetFile(scale, libraryAssetName) {
    return null;
  }
  getAsset(assetName, layerId = -1) {
    return this.assetCollection?.getAsset(assetName) ?? null;
  }
  getSpriteAssetName(scale, layerId) {
    if (this._data == null || layerId >= FurnitureVisualizationData.LAYER_NAMES.length) return "";
    let assetNameEntry = this._assetNames[layerId];
    if (assetNameEntry == null) {
      let spriteAssetNameWithoutFrame = this.getSpriteAssetNameWithoutFrame(scale, layerId, true);
      if (this._cacheSize === 1) return spriteAssetNameWithoutFrame;
      assetNameEntry = { prefix: spriteAssetNameWithoutFrame, frame: Number.NaN, name: "", spriteId: -1, updateId: -1 };
      this._assetNames[layerId] = assetNameEntry;
    }
    let frameNumber = this.getFrameNumber(scale, layerId);
    if (frameNumber !== assetNameEntry.frame) {
      assetNameEntry.frame = frameNumber;
      assetNameEntry.name = `${assetNameEntry.prefix}${frameNumber}`;
    }
    return assetNameEntry.name;
  }
  getSpriteAssetNameWithoutFrame(scale, layerId, useCache) {
    let size = useCache ? this._cacheSize : this.getSize(scale);
    let isIcon = size === 1;
    let layerName = layerId !== this._shadowLayerIndex ? (FurnitureVisualizationData.LAYER_NAMES[layerId] ?? "") : "sd";
    if (isIcon) return `${this._type}${FurnitureVisualization.ICON_LAYER_ID}${layerName}`;
    let assetNameBuffer = FurnitureVisualization._assetNameBuffer ?? new ByteStringBuffer();
    FurnitureVisualization._assetNameBuffer = assetNameBuffer;
    assetNameBuffer.length = 0;
    assetNameBuffer.appendString(this._type);
    assetNameBuffer.appendString(FurnitureVisualization.NAME_SEPARATOR);
    assetNameBuffer.appendString(size);
    assetNameBuffer.appendString(FurnitureVisualization.NAME_SEPARATOR);
    assetNameBuffer.appendString(layerName);
    assetNameBuffer.appendString(FurnitureVisualization.NAME_SEPARATOR);
    assetNameBuffer.appendString(this.direction);
    assetNameBuffer.appendString(FurnitureVisualization.NAME_SEPARATOR);
    return assetNameBuffer.toString();
  }
  getSpriteTag(scale, direction, layerId) {
    if (this._spriteTags[layerId] != null) return this._spriteTags[layerId];
    let tag = this._data?.getTag(scale, direction, layerId) ?? "";
    this._spriteTags[layerId] = tag;
    return tag;
  }
  getSpriteFilters(scale, direction, layerId) {
    return null;
  }
  getSpriteAlpha(scale, direction, layerId) {
    if (this._spriteAlphas[layerId] != null && !this._alphaChanged) return this._spriteAlphas[layerId];
    let alpha = FurnitureVisualization.toInt(
      Math.trunc(
        (this._data?.getAlpha(scale, direction, layerId) ?? LayerData.DEFAULT_ALPHA) *
          this.alphaMultiplier *
          this._wiredAlphaMultiplier,
      ),
    );
    this._spriteAlphas[layerId] = alpha;
    return alpha;
  }
  getSpriteColor(scale, layerId, selectedColor) {
    if (this._spriteColors[layerId] != null) return this._spriteColors[layerId];
    let color = this._data?.getColor(scale, layerId, selectedColor) ?? ColorData.DEFAULT_COLOR;
    this._spriteColors[layerId] = color;
    return color;
  }
  getSpriteXOffset(scale, direction, layerId) {
    if (this._spriteXOffsets[layerId] != null) return this._spriteXOffsets[layerId];
    let xOffset = FurnitureVisualization.toInt(
      this._data?.getXOffset(scale, direction, layerId) ?? LayerData.DEFAULT_X_OFFSET,
    );
    this._spriteXOffsets[layerId] = xOffset;
    return xOffset;
  }
  getSpriteYOffset(scale, direction, layerId) {
    if (layerId === this._shadowLayerIndex)
      return FurnitureVisualization.toInt(Math.ceil(this._shadowLiftAmount * (scale / 2)));
    if (this._spriteYOffsets[layerId] != null) return this._spriteYOffsets[layerId];
    let yOffset = FurnitureVisualization.toInt(
      this._data?.getYOffset(scale, direction, layerId) ?? LayerData.DEFAULT_Y_OFFSET,
    );
    this._spriteYOffsets[layerId] = yOffset;
    return yOffset;
  }
  getSpriteMouseCapture(scale, direction, layerId) {
    if (this._spriteMouseCaptures[layerId] != null) return this._spriteMouseCaptures[layerId];
    let mouseCapture = !(this._data?.getIgnoreMouse(scale, direction, layerId) ?? false);
    this._spriteMouseCaptures[layerId] = mouseCapture;
    return mouseCapture;
  }
  getSpriteInk(scale, direction, layerId) {
    if (this._spriteInks[layerId] != null) return this._spriteInks[layerId];
    let ink = FurnitureVisualization.toInt(this._data?.getInk(scale, direction, layerId) ?? LayerData.DEFAULT_INK);
    this._spriteInks[layerId] = ink;
    return ink;
  }
  getSpriteZOffset(scale, direction, layerId) {
    if (this._spriteZOffsets[layerId] != null) return this._spriteZOffsets[layerId];
    let zOffset = this._data?.getZOffset(scale, direction, layerId) ?? LayerData.DEFAULT_Z_OFFSET;
    this._spriteZOffsets[layerId] = zOffset;
    return zOffset;
  }
  getSpriteFlipH(scale, direction, layerId) {
    return false;
  }
  getSize(scale) {
    return this._data?.getSize(scale) ?? scale;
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
  updateSpriteFilters(scale, roomObjectSprite, layerId) {
    if (roomObjectSprite.blendMode === BlendMode.ADD) {
      roomObjectSprite.filters = null;
      return;
    }
    let spriteFilters = this.getSpriteFilters(scale, this.direction, layerId);
    let highlightFilters =
      layerId === this._shadowLayerIndex ||
      FurnitureHighlightFilterFactory.usesCompositeSilhouette(this._wiredHighlightType)
        ? null
        : this._wiredHighlightFilters;
    if (
      !FurnitureVisualization.combinedListWillEqual(
        this._filters,
        highlightFilters,
        spriteFilters,
        roomObjectSprite.filters,
      )
    ) {
      roomObjectSprite.filters = FurnitureVisualization.combineFilters(this._filters, highlightFilters, spriteFilters);
    }
  }
  static combinedListWillEqual(filters, highlightFilters, spriteFilters, currentFilters) {
    let expectedCount = (filters?.length ?? 0) + (highlightFilters?.length ?? 0) + (spriteFilters?.length ?? 0);
    if (expectedCount === 0) return currentFilters == null || currentFilters.length === 0;
    if (currentFilters == null || currentFilters.length !== expectedCount) return false;
    let index = 0;
    for (let list of [filters, highlightFilters, spriteFilters])
      if (list != null) {
        for (let filter of list) if (filter !== currentFilters[index++]) return false;
      }
    return true;
  }
  static combineFilters(filters, highlightFilters, spriteFilters) {
    let combined = [];
    for (let list of [filters, highlightFilters, spriteFilters])
      if (list != null) for (let filter of list) combined.push(filter);
    return combined.length === 0 ? null : combined;
  }
  updateWiredHighlightComposite(layersAnimated) {
    if (!FurnitureHighlightFilterFactory.usesCompositeSilhouette(this._wiredHighlightType)) {
      this._highlightComposite.clear(true);
      return;
    }
    let sprites = [];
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
        sprites.push(sprite);
      }
    }
    let alphaFactor = this.alphaMultiplier * this._wiredAlphaMultiplier;
    if (this._lookThrough) {
      alphaFactor *= 0.2;
    }
    let alpha = Math.round(255 * Math.max(0, Math.min(1, alphaFactor)));
    this._highlightComposite.update(
      sprites,
      this._wiredHighlightFilters,
      alpha,
      this._type,
      this.direction,
      false,
      layersAnimated,
    );
  }
  updateWiredHighlight(roomObjectModel) {
    let number = roomObjectModel.getNumber(RoomObjectVariableEnum.FURNITURE_WIRED_HIGHLIGHT_TYPE);
    let highlightType = Number.isNaN(number) ? FurniHighlightType.OUTLINE : number | 0;
    let highlightStrength = FurnitureHighlightFilterFactory.quantizeStrength(
      roomObjectModel.getNumber(RoomObjectVariableEnum.FURNITURE_WIRED_HIGHLIGHT_STRENGTH),
    );
    let colorNumber = roomObjectModel.getNumber(RoomObjectVariableEnum.FURNITURE_WIRED_HIGHLIGHT_COLOR);
    let highlightColor = Number.isNaN(colorNumber) ? 16777215 : (colorNumber | 0) & 16777215;
    if (!(
      highlightType === this._wiredHighlightType &&
      highlightStrength === this._wiredHighlightStrength &&
      highlightColor === this._wiredHighlightColor
    )) {
      if (highlightType !== this._wiredHighlightType || highlightColor !== this._wiredHighlightColor) {
        this._wiredHighlightFilterCache = {};
      }
      this._wiredHighlightType = highlightType;
      this._wiredHighlightStrength = highlightStrength;
      this._wiredHighlightColor = highlightColor;
      this._wiredHighlightFilters = this.getCachedWiredHighlightFilters();
    }
  }
  getCachedWiredHighlightFilters() {
    if (this._wiredHighlightStrength === 0) return null;
    let key = String(this._wiredHighlightStrength);
    let filters = this._wiredHighlightFilterCache[key];
    if (filters == null) {
      filters = FurnitureHighlightFilterFactory.create(
        this._wiredHighlightType,
        this._wiredHighlightColor,
        this._wiredHighlightStrength,
      );
      this._wiredHighlightFilterCache[key] = filters;
    }
    return filters;
  }
  get additionalSpriteCount() {
    return this._highlightComposite == null ? 0 : 1;
  }
  getAdditionalSprite(index) {
    return (index | 0) === 0 && this._highlightComposite != null ? this._highlightComposite.sprite : null;
  }
  resetSprite(roomObjectSprite, layerId) {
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
      delete this._spriteAlphas[layerId];
    }
  }
  updateAssetAndSpriteCache(cacheScale, cacheDirection) {
    if (this._cacheDirection !== cacheDirection || this._cacheScale !== cacheScale) {
      this._assetNames = [];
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
