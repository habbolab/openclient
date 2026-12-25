var AvatarVisualization = class AvatarVisualization extends RoomObjectSpriteVisualization {
  static {
    __name(this, "AvatarVisualization");
  }
  static AVATAR_SPRITE_TAG = "avatar";
  static AVATAR_SPRITE_DEFAULT_DEPTH = -0.01;
  static AVATAR_OWN_DEPTH_ADJUST = 0.001;
  static AVATAR_SPRITE_LAYING_DEPTH = -0.409;
  static SPRITE_INDEX_AVATAR = 0;
  static SPRITE_INDEX_SHADOW = 1;
  static BASE_Y_SCALE = 1e3;
  static ANIMATION_FRAME_UPDATE_INTERVAL = 2;
  static DEFAULT_CANVAS_OFFSETS = [0, 0, 0];
  static SNOWBOARDING_EFFECT = 97;
  static FREEZE_EFFECT = 218;
  static MAX_EFFECT_CACHE = 3;
  static VARIABLE_HOLDER_HIGHLIGHT_FILTERS = [
    new FlashColorMatrixFilter([0.9, 0, 0, 0, 0, 0, 1, 0, 0, 40, 0, 0, 1, 0, 80, 0, 0, 0, 0.85, 0]),
    new GlowFilter(12318714, 1, 4, 4, 4, 1, true, false),
  ];
  static INITIAL_RESERVED_SPRITES = 2;
  static ADDITION_ID_IDLE = 1;
  static ADDITION_ID_TYPING = 2;
  static ADDITION_ID_EXPRESSION = 3;
  static ADDITION_ID_NUMBER_BUBBLE = 4;
  static ADDITION_ID_GAME_CLICK_TARGET = 5;
  static ADDITION_ID_MUTED_BUBBLE = 6;
  static ADDITION_ID_GUIDE_STATUS_BUBBLE = 7;
  static ADDITION_ID_HABBICON_BUBBLE = 8;
  static ADDITION_ID_STACKED_ADDITIONS = 9;
  _lastAnimationUpdateTime = -1e3;
  _animationUpdateIntervalMs = 41;
  _avatarVisualizationData = null;
  _roomData = null;
  _avatars = new HabboMap();
  _cachedAvatarEffects = new HabboMap();
  _updatesUntilFrameUpdate = 0;
  _avatarVisualizationIsAnimating = false;
  _figure = "";
  _gender = "";
  _forcedAnimFrames = 0;
  _shadowAsset = null;
  _forceUpdate = false;
  _actionCacheCleanupCountdown = Math.random() * 200 + 200;
  _headAngle = -1;
  _bodyAngle = -1;
  _roomRelativeBodyAngle = 0;
  _roomRelativeHeadAngle = 0;
  _cachedFigureBounds = null;
  _additionOriginalAlphas = new Map();
  _renderedHeadAngle = -1;
  _habbiconSpinOffset = 0;
  _extraSpritesStartIndex = AvatarVisualization.INITIAL_RESERVED_SPRITES;
  _additions = null;
  _geometryUpdateId = -1;
  _variableFxManagerUpdateId = -1;
  _variableFxStackController = new VariableFxStackController();
  _posture = "";
  _postureParameter = "";
  _isTalking = false;
  _isSleeping = false;
  _isBlinking = false;
  _expressionType = 0;
  _gesture = 0;
  _danceStyle = 0;
  _mouseHighlight = 0;
  _highlightedAvatarBitmap = null;
  _mouseHighlightEnabled = false;
  _variableHolderHighlight = false;
  _signType = -1;
  _isBlocked = false;
  _effectType = 0;
  _carryObject = 0;
  _useObject = 0;
  _postureOffset = 0;
  _baseY = 0;
  _figureCanStandUp = false;
  _isLaying = false;
  _layInside = false;
  _activeAvatarImage = null;
  _isOwnAvatar = false;
  _alphaMultiplier = 1;
  _wiredAlphaMultiplier = 1;
  _wiredClickThrough = false;
  _wiredHighlightType = FurniHighlightType.OUTLINE;
  _wiredHighlightStrength = 0;
  _wiredHighlightColor = 16777215;
  _wiredHighlightFilters = null;
  _wiredHighlightFilterCache = {};
  _highlightComposite = new FurnitureHighlightComposite();
  _disposed = false;
  static _scaledTextureCache = new WeakMap();
  static truncateToInt(value) {
    return Number.isFinite(value) ? Math.trunc(value) : 0;
  }
  get disposed() {
    return this._disposed;
  }
  get angle() {
    return this._bodyAngle;
  }
  get figureBounds() {
    if (this._cachedFigureBounds != null) return this._cachedFigureBounds.clone();
    if (this._activeAvatarImage == null) return new FlashRectangle();
    let avatarImage = this.getAvatarImage(this._visualizationScale, 0, true);
    if (avatarImage == null) return new FlashRectangle();
    avatarImage.setDirectionAngle(
      AvatarSetType.FULL,
      AvatarVisualization.toAvatarDirectionAngle(this._roomRelativeBodyAngle),
    );
    avatarImage.initActionAppends();
    avatarImage.appendAction(AvatarAction.POSTURE, this._posture, this._postureParameter);
    avatarImage.endActionAppends();
    if (this._roomRelativeHeadAngle !== this._roomRelativeBodyAngle && this._posture !== AvatarAction.POSTURE_LAY) {
      avatarImage.setDirectionAngle(
        AvatarSetType.HEAD,
        AvatarVisualization.toAvatarDirectionAngle(this._roomRelativeHeadAngle),
      );
    }
    let image = avatarImage.getImage(AvatarSetType.FULL, false);
    if (image == null) return new FlashRectangle();
    let canvasOffsets = AvatarVisualization.getCanvasOffsetsOrDefault(avatarImage);
    this._cachedFigureBounds = image.getColorBoundsRect(4278190080, 0, false);
    this._cachedFigureBounds.offset(
      Math.trunc(canvasOffsets[0] - image.width / 2),
      this.calculateImageOffsetY(image.height, this._visualizationScale, canvasOffsets[1]),
    );
    return this._cachedFigureBounds.clone();
  }
  get effectAdjustedFigureBounds() {
    let figureBounds = this.figureBounds;
    if (this._effectType > 0 && this._activeAvatarImage != null) {
      figureBounds.y += this._activeAvatarImage.getFaceOffset(!this._figureCanStandUp);
    }
    return figureBounds;
  }
  get posture() {
    return this._posture;
  }
  get habbiconFacingDirection() {
    return this._activeAvatarImage == null
      ? 0
      : AvatarVisualization.resolveHabbiconFacingDirection(this._activeAvatarImage.getDirection());
  }
  set roomData(roomData) {
    this._roomData = roomData;
  }
  get roomData() {
    return this._roomData;
  }
  static resolveHabbiconFacingDirection(direction) {
    direction = (((direction | 0) % 8) + 8) % 8;
    return direction <= 2 ? 1 : direction >= 4 && direction <= 6 ? -1 : 0;
  }
  static toAvatarDirectionAngle(angle) {
    return AvatarVisualization.normalizeDirectionAngle(angle - (135 - 22.5));
  }
  static getCanvasOffsetsOrDefault(avatarImage) {
    let canvasOffsets = avatarImage.getCanvasOffsets();
    return canvasOffsets != null && canvasOffsets.length >= 3
      ? canvasOffsets
      : AvatarVisualization.DEFAULT_CANVAS_OFFSETS;
  }
  calculateImageOffsetY(imageHeight, scale, canvasOffsetY) {
    let offsetY = Math.trunc(-imageHeight + scale / 4 + canvasOffsetY + this._postureOffset);
    if (
      this._posture === AvatarAction.POSTURE_SNOWWAR_DIE_BACK ||
      this._posture === AvatarAction.POSTURE_SNOWWAR_DIE_FRONT
    ) {
      offsetY = Math.trunc(offsetY + (20 * scale) / 32);
    }
    return offsetY;
  }
  static normalizeDirectionAngle(angle) {
    return (((angle | 0) % 360) + 360) % 360;
  }
  dispose() {
    this.resetImages();
    this._avatars.dispose();
    this._cachedAvatarEffects.dispose();
    this._highlightComposite?.dispose();
    this._highlightComposite = null;
    this._wiredHighlightFilters = null;
    this._wiredHighlightFilterCache = {};
    this._avatarVisualizationData = null;
    this._roomData = null;
    this._variableFxStackController = null;
    this._shadowAsset = null;
    if (this._additions != null) {
      for (let addition of this._additions.getValues()) addition.dispose();
      this._additions = null;
    }
    this._additionOriginalAlphas.clear();
    super.dispose();
    this._disposed = true;
  }
  initialize(avatarVisualizationData) {
    this._avatarVisualizationData = avatarVisualizationData;
    this.createSprites(AvatarVisualization.INITIAL_RESERVED_SPRITES);
    return true;
  }
  getSpriteList() {
    let activeAvatarImage = this._activeAvatarImage;
    if (activeAvatarImage == null) return null;
    let sprite = this.getSprite(AvatarVisualization.SPRITE_INDEX_SHADOW);
    let shadowData = null;
    if (sprite != null) {
      shadowData = new RoomObjectSpriteData();
      shadowData.alpha = sprite.alpha;
      shadowData.x = sprite.offsetX;
      shadowData.y = sprite.offsetY;
      shadowData.name = sprite.assetName.length > 0 ? sprite.assetName : sprite.libraryAssetName;
      shadowData.width = sprite.width;
      shadowData.height = sprite.height;
      shadowData.z = sprite.relativeDepth - this.getSprite(AvatarVisualization.SPRITE_INDEX_AVATAR).relativeDepth;
    }
    let serverRenderData = activeAvatarImage.getServerRenderData();
    let sprites = activeAvatarImage.getSprites();
    let direction = activeAvatarImage.getDirection();
    let figureOffsetY = 0;
    if (!this._figureCanStandUp)
      for (let sprite of sprites)
        if (sprite.id === AvatarVisualization.AVATAR_SPRITE_TAG) {
          figureOffsetY += sprite.getDirectionOffsetY(direction) + (activeAvatarImage.getLayerData(sprite)?.dy ?? 0);
        }
    if (shadowData != null) {
      shadowData.y -= figureOffsetY;
    }
    for (let sprite of sprites) {
      let roomObjectSpriteData = new RoomObjectSpriteData();
      let layerData = activeAvatarImage.getLayerData(sprite);
      let animationFrame = 0;
      let offsetX = sprite.getDirectionOffsetX(direction);
      let offsetY = sprite.getDirectionOffsetY(direction);
      let directionOffsetZ = sprite.getDirectionOffsetZ(direction);
      let spriteDirection = 0;
      if (sprite.hasDirections) {
        spriteDirection = direction;
      }
      if (layerData != null) {
        animationFrame = layerData.animationFrame;
        offsetX += layerData.dx;
        offsetY += layerData.dy;
        spriteDirection += layerData.directionOffset;
      }
      let scale = 64;
      if (scale < 48) {
        offsetX /= 2;
        offsetY /= 2;
      }
      if (spriteDirection < 0) {
        spriteDirection += 8;
      } else {
        if (spriteDirection > 7) {
          spriteDirection -= 8;
        }
      }
      let assetName = `${activeAvatarImage.getScale()}_${sprite.member}_${spriteDirection}_${animationFrame}`;
      let asset = activeAvatarImage.getAsset(assetName);
      if (asset == null) continue;
      roomObjectSpriteData.x = -asset.offset.x - scale / 2 + offsetX;
      roomObjectSpriteData.y = -asset.offset.y + offsetY - figureOffsetY;
      if (sprite.hasStaticY) {
        roomObjectSpriteData.y += (this._baseY * scale) / (2 * AvatarVisualization.BASE_Y_SCALE);
      }
      if (sprite.ink === 33) {
        roomObjectSpriteData.blendMode = BlendMode.ADD;
      }
      roomObjectSpriteData.name = assetName;
      roomObjectSpriteData.z = this._isLaying
        ? AvatarVisualization.AVATAR_SPRITE_LAYING_DEPTH - 0.001 * this.spriteCount * directionOffsetZ
        : -(0.001 * this.spriteCount * directionOffsetZ);
      roomObjectSpriteData.z += 37e-12;
      let rectangle = asset.rectangle;
      if (rectangle == null) {
        roomObjectSpriteData.width = 60;
        roomObjectSpriteData.height = 60;
      } else {
        roomObjectSpriteData.width = rectangle.width;
        roomObjectSpriteData.height = rectangle.height;
      }
      serverRenderData.push(roomObjectSpriteData);
    }
    let avatarSpriteData = activeAvatarImage.avatarSpriteData;
    if (avatarSpriteData != null && avatarSpriteData.paletteIsGrayscale) {
      let grayscaleColor = String(avatarSpriteData.reds[0] ?? "");
      for (let renderData of serverRenderData)
        if (!renderData.name.startsWith("h_std_fx") && !renderData.name.startsWith("h_std_sd")) {
          renderData.color = grayscaleColor;
        }
    }
    if (shadowData != null) {
      serverRenderData.push(shadowData);
    }
    return serverRenderData;
  }
  getAvatarRendererAsset(assetName) {
    return this._avatarVisualizationData?.getAvatarRendererAsset(assetName) ?? null;
  }
  avatarImageReady(event) {
    this._forceUpdate = true;
  }
  avatarEffectReady(event) {
    this._forceUpdate = true;
  }
  addAddition(gameClickTarget) {
    if (this._additions == null) {
      this._additions = new HabboMap();
    }
    if (this._additions.hasKey(gameClickTarget.id))
      throw new Error(`Avatar addition with index ${gameClickTarget.id} already exists!`);
    this._additions.add(gameClickTarget.id, gameClickTarget);
    this._additionOriginalAlphas.set(gameClickTarget.id, 255);
    return gameClickTarget;
  }
  removeEmptyStackedAdditions(addition, sprite) {
    this._additionOriginalAlphas.set(addition.id, sprite.alpha);
    sprite.alpha = Math.trunc(sprite.alpha * this._wiredAlphaMultiplier);
  }
  getAddition(additionId) {
    return this._additions?.getValue(additionId) ?? null;
  }
  get avatarShadowSprite() {
    return this.getSprite(AvatarVisualization.SPRITE_INDEX_SHADOW);
  }
  get typingBubbleSprite() {
    let addition = this.getAddition(AvatarVisualization.ADDITION_ID_TYPING);
    return addition == null || this._additions == null
      ? null
      : this.getSprite(this._extraSpritesStartIndex + this._additions.indexOf(addition));
  }
  get croppedAvatarImage() {
    return this._highlightedAvatarBitmap == null
      ? null
      : (this._activeAvatarImage?.getImageWithCroppedTop(AvatarSetType.FULL, false) ?? null);
  }
  removeAddition(additionId) {
    let addition = this.getAddition(additionId);
    if (!(addition == null || this._additions == null)) {
      this._additions.remove(additionId);
      this._additionOriginalAlphas.delete(additionId);
      addition.dispose();
    }
  }
  update(roomGeometry, time, update, skipUpdate) {
    let object = this.object;
    let model = object?.getModel();
    if (object == null || model == null || this._avatarVisualizationData == null) return;
    if (--this._actionCacheCleanupCountdown <= 0 && this._activeAvatarImage != null) {
      this._activeAvatarImage.disposeInactiveActionCache();
      this._actionCacheCleanupCountdown = 500;
    }
    let isAnimationUpdate = time >= this._lastAnimationUpdateTime + this._animationUpdateIntervalMs;
    if (isAnimationUpdate) {
      this._lastAnimationUpdateTime += this._animationUpdateIntervalMs;
      if (this._lastAnimationUpdateTime + this._animationUpdateIntervalMs < time) {
        this._lastAnimationUpdateTime = time - this._animationUpdateIntervalMs;
      }
    }
    let scale = roomGeometry.scale;
    let imageChanged = false;
    let scaleChanged = false;
    let objectChanged = false;
    let effectType = this._effectType;
    let alphaMultiplier = this._alphaMultiplier;
    let wiredAlphaMultiplier = this._wiredAlphaMultiplier;
    let effectChanged = false;
    let alphaChanged = false;
    let modelChanged = this.updateModel(model, scale, update);
    let highlightChanged = this.updateWiredHighlight(model);
    if (this._forceUpdate) {
      this.resetImages();
      this._forceUpdate = false;
    }
    if (modelChanged || scale !== this._visualizationScale || this._activeAvatarImage == null) {
      if (scale !== this._visualizationScale) {
        scaleChanged = true;
        this._cachedFigureBounds = null;
        this.validateActions(scale);
      }
      if (effectType !== this._effectType) {
        effectChanged = true;
      }
      if (alphaMultiplier !== this._alphaMultiplier || wiredAlphaMultiplier !== this._wiredAlphaMultiplier) {
        alphaChanged = true;
      }
      if (scaleChanged || this._activeAvatarImage == null || effectChanged || alphaChanged) {
        this._activeAvatarImage = this.getAvatarImage(scale, this._effectType);
        if (this._activeAvatarImage == null) return;
        imageChanged = true;
      }
      if (this._activeAvatarImage == null) return;
      if (effectChanged && this._activeAvatarImage.animationHasResetOnToggle) {
        this._activeAvatarImage.resetAnimationFrameCounter();
      }
      this.updateShadow(scale);
      objectChanged = this.updateObject(object, roomGeometry, update, true);
      this.updateActions(this._activeAvatarImage);
      if (this._additions != null) {
        let spriteIndex = this._extraSpritesStartIndex;
        for (let addition of this._additions.getValues()) {
          let sprite = this.getSprite(spriteIndex++);
          if (sprite != null) {
            sprite.alpha = this._additionOriginalAlphas.get(addition.id) ?? 255;
            addition.update(sprite, scale);
            this.removeEmptyStackedAdditions(addition, sprite);
            sprite.skipMouseHandling = this._wiredClickThrough;
          }
        }
      }
      this._visualizationScale = scale;
    } else objectChanged = this.updateObject(object, roomGeometry, update);
    if (isAnimationUpdate && this._additions != null) {
      let spriteIndex = this._extraSpritesStartIndex;
      for (let addition of this._additions.getValues()) {
        let sprite = this.getSprite(spriteIndex++);
        if (sprite != null) {
          sprite.alpha = this._additionOriginalAlphas.get(addition.id) ?? 255;
          if (addition.animate(sprite)) {
            this.increaseUpdateId();
          }
          this.removeEmptyStackedAdditions(addition, sprite);
        }
      }
      if (this.removeStackedAdditionsIfEmpty()) {
        this.increaseUpdateId();
      }
    }
    let needsUpdate = objectChanged || modelChanged || scaleChanged;
    let animationUpdate =
      (this._avatarVisualizationIsAnimating || this._forcedAnimFrames > 0) && update && isAnimationUpdate;
    if (needsUpdate) {
      this._forcedAnimFrames = AvatarVisualization.ANIMATION_FRAME_UPDATE_INTERVAL;
    }
    if (!needsUpdate && !animationUpdate) {
      if (highlightChanged) {
        this.updateWiredHighlightSprites();
        this.increaseUpdateId();
      }
      return;
    }
    this.increaseUpdateId();
    if (isAnimationUpdate) {
      this._forcedAnimFrames--;
      this._updatesUntilFrameUpdate--;
    }
    if (this._updatesUntilFrameUpdate <= 0 || scaleChanged || modelChanged || imageChanged) {
      this._activeAvatarImage?.updateAnimationByFrames(1);
      this._updatesUntilFrameUpdate = AvatarVisualization.ANIMATION_FRAME_UPDATE_INTERVAL;
    } else {
      if (highlightChanged) {
        this.updateWiredHighlightSprites();
      }
      return;
    }
    this.updateAvatarSprite(scale);
    this.updateAvatarExtraSprites(scale);
    this.updateWiredHighlightSprites();
  }
  updateModel(roomObjectModel, scale, update) {
    let updateId = this._roomData?.variableFxVisualizationManager?.updateId ?? -1;
    if (roomObjectModel.getUpdateID() === this._modelUpdateId && updateId === this._variableFxManagerUpdateId)
      return false;
    let changed = false;
    let truncateToInt = AvatarVisualization.truncateToInt;
    let setIfChanged = __name(
      (value, apply, current) => (value === current ? false : (apply(value), true)),
      "setIfChanged",
    );
    if (
      setIfChanged(
        roomObjectModel.getNumber(RoomObjectVariableEnum.AVATAR_TALK) > 0 && update,
        (isTalking) => {
          this._isTalking = isTalking;
        },
        this._isTalking,
      )
    ) {
      changed = true;
    }
    let expressionType = truncateToInt(roomObjectModel.getNumber(RoomObjectVariableEnum.AVATAR_EXPRESSION));
    if (expressionType !== this._expressionType) {
      this._expressionType = expressionType;
      changed = true;
    }
    if (
      setIfChanged(
        roomObjectModel.getNumber(RoomObjectVariableEnum.AVATAR_SLEEP) > 0,
        (isSleeping) => {
          this._isSleeping = isSleeping;
        },
        this._isSleeping,
      )
    ) {
      changed = true;
    }
    if (
      setIfChanged(
        roomObjectModel.getNumber(RoomObjectVariableEnum.AVATAR_BLINK) > 0 && update,
        (isBlinking) => {
          this._isBlinking = isBlinking;
        },
        this._isBlinking,
      )
    ) {
      changed = true;
    }
    let gesture = truncateToInt(roomObjectModel.getNumber(RoomObjectVariableEnum.AVATAR_GESTURE));
    if (gesture !== this._gesture) {
      this._gesture = gesture;
      changed = true;
    }
    let string = roomObjectModel.getString(RoomObjectVariableEnum.AVATAR_POSTURE);
    if (string !== this._posture) {
      this._posture = string;
      this._cachedFigureBounds = null;
      changed = true;
    }
    let postureParameter = roomObjectModel.getString(RoomObjectVariableEnum.AVATAR_POSTURE_PARAMETER);
    if (postureParameter !== this._postureParameter) {
      this._postureParameter = postureParameter;
      this._cachedFigureBounds = null;
      changed = true;
    }
    if (
      setIfChanged(
        roomObjectModel.getNumber(RoomObjectVariableEnum.AVATAR_CAN_STAND_UP) > 0,
        (figureCanStandUp) => {
          this._figureCanStandUp = figureCanStandUp;
        },
        this._figureCanStandUp,
      )
    ) {
      changed = true;
    }
    let baseY = truncateToInt(
      roomObjectModel.getNumber(RoomObjectVariableEnum.AVATAR_VERTICAL_OFFSET) * AvatarVisualization.BASE_Y_SCALE,
    );
    if (baseY !== this._baseY) {
      this._baseY = baseY;
      changed = true;
    }
    let danceStyle = truncateToInt(roomObjectModel.getNumber(RoomObjectVariableEnum.AVATAR_DANCE));
    if (danceStyle !== this._danceStyle) {
      this._danceStyle = danceStyle;
      changed = true;
    }
    let effectType = truncateToInt(roomObjectModel.getNumber(RoomObjectVariableEnum.AVATAR_EFFECT));
    if (effectType !== this._effectType) {
      this._effectType = effectType;
      changed = true;
    }
    let carryObject = truncateToInt(roomObjectModel.getNumber(RoomObjectVariableEnum.AVATAR_CARRY_OBJECT));
    if (carryObject !== this._carryObject) {
      this._carryObject = carryObject;
      changed = true;
    }
    let useObject =
      carryObject > 0 && roomObjectModel.getNumber(RoomObjectVariableEnum.AVATAR_USE_OBJECT) > 0 ? carryObject : 0;
    if (useObject !== this._useObject) {
      this._useObject = useObject;
      changed = true;
    }
    let headAngle = truncateToInt(roomObjectModel.getNumber(RoomObjectVariableEnum.HEAD_DIRECTION));
    if (headAngle !== this._headAngle) {
      this._headAngle = headAngle;
      changed = true;
    }
    let number = roomObjectModel.getNumber(RoomObjectVariableEnum.FURNITURE_WIRED_TRANSPARENCY);
    let wiredAlphaMultiplier = Number.isNaN(number) ? 1 : 1 - Math.max(0, Math.min(100, number)) / 100;
    let wiredClickThrough = roomObjectModel.getNumber(RoomObjectVariableEnum.FURNITURE_WIRED_CLICK_THROUGH) > 0;
    if (wiredAlphaMultiplier !== this._wiredAlphaMultiplier || wiredClickThrough !== this._wiredClickThrough) {
      this._wiredAlphaMultiplier = wiredAlphaMultiplier;
      this._wiredClickThrough = wiredClickThrough;
      changed = true;
    }
    let alphaMultiplier = roomObjectModel.getNumber(RoomObjectVariableEnum.AVATAR_ALPHA_MULTIPLIER);
    if (Number.isNaN(alphaMultiplier)) {
      alphaMultiplier = 1;
    }
    if (alphaMultiplier !== this._alphaMultiplier) {
      this._alphaMultiplier = alphaMultiplier;
      changed = true;
    }
    changed = this.updateAdditions(roomObjectModel, scale) || changed;
    this.validateActions(scale);
    let gender = roomObjectModel.getString(RoomObjectVariableEnum.AVATAR_GENDER);
    if (gender !== this._gender) {
      this._gender = gender;
      this._cachedFigureBounds = null;
      changed = true;
    }
    if (this.updateFigure(roomObjectModel.getString(RoomObjectVariableEnum.AVATAR_FIGURE))) {
      changed = true;
    }
    if (roomObjectModel.hasNumber(RoomObjectVariableEnum.AVATAR_SIGN)) {
      let signType = truncateToInt(roomObjectModel.getNumber(RoomObjectVariableEnum.AVATAR_SIGN));
      if (signType !== this._signType) {
        this._signType = signType;
        changed = true;
      }
    }
    if (
      roomObjectModel.hasNumber(RoomObjectVariableEnum.AVATAR_BLOCKED) &&
      this.updateIsBlocked(roomObjectModel.getNumber(RoomObjectVariableEnum.AVATAR_BLOCKED) > 0)
    ) {
      changed = true;
    }
    if (
      setIfChanged(
        roomObjectModel.getNumber(RoomObjectVariableEnum.AVATAR_HIGHLIGHT_ENABLE) > 0,
        (mouseHighlightEnabled) => {
          this._mouseHighlightEnabled = mouseHighlightEnabled;
        },
        this._mouseHighlightEnabled,
      )
    ) {
      changed = true;
    }
    if (this._mouseHighlightEnabled) {
      let mouseHighlight = truncateToInt(roomObjectModel.getNumber(RoomObjectVariableEnum.AVATAR_MOUSE_HIGHLIGHT));
      if (mouseHighlight !== this._mouseHighlight) {
        this._mouseHighlight = mouseHighlight;
        changed = true;
      }
    }
    if (
      setIfChanged(
        roomObjectModel.getNumber(RoomObjectVariableEnum.AVATAR_WIRED_VARIABLE_HOLDER_HIGHLIGHT) > 0,
        (variableHolderHighlight) => {
          this._variableHolderHighlight = variableHolderHighlight;
        },
        this._variableHolderHighlight,
      )
    ) {
      changed = true;
    }
    if (
      setIfChanged(
        roomObjectModel.getNumber(RoomObjectVariableEnum.AVATAR_OWN_USER) > 0,
        (isOwnAvatar) => {
          this._isOwnAvatar = isOwnAvatar;
        },
        this._isOwnAvatar,
      )
    ) {
      changed = true;
    }
    this._modelUpdateId = roomObjectModel.getUpdateID();
    this._variableFxManagerUpdateId = updateId;
    return changed;
  }
  updateAdditions(model, scale) {
    let changed = false;
    let addition = this.getAddition(AvatarVisualization.ADDITION_ID_IDLE);
    if (this._isSleeping) {
      if (addition == null) {
        this.addAddition(new FloatingIdleZ(AvatarVisualization.ADDITION_ID_IDLE, this));
      }
      changed = true;
    } else {
      if (addition != null) {
        this.removeAddition(AvatarVisualization.ADDITION_ID_IDLE);
      }
    }
    if (model.getNumber(RoomObjectVariableEnum.AVATAR_IS_MUTED) > 0) {
      if (this.getAddition(AvatarVisualization.ADDITION_ID_MUTED_BUBBLE) == null) {
        this.addAddition(new MutedBubble(AvatarVisualization.ADDITION_ID_MUTED_BUBBLE, this));
      }
      this.removeAddition(AvatarVisualization.ADDITION_ID_TYPING);
      changed = true;
    } else {
      if (this.getAddition(AvatarVisualization.ADDITION_ID_MUTED_BUBBLE) != null) {
        this.removeAddition(AvatarVisualization.ADDITION_ID_MUTED_BUBBLE);
        changed = true;
      }
      if (model.getNumber(RoomObjectVariableEnum.AVATAR_IS_TYPING) > 0) {
        if (this.getAddition(AvatarVisualization.ADDITION_ID_TYPING) == null) {
          this.addAddition(new TypingBubble(AvatarVisualization.ADDITION_ID_TYPING, this));
          changed = true;
        }
      } else {
        if (this.getAddition(AvatarVisualization.ADDITION_ID_TYPING) != null) {
          this.removeAddition(AvatarVisualization.ADDITION_ID_TYPING);
          changed = true;
        }
      }
    }
    let guideStatus = AvatarVisualization.truncateToInt(model.getNumber(RoomObjectVariableEnum.AVATAR_GUIDE_STATUS));
    if (guideStatus !== AvatarGuideStatus.NONE) {
      this.removeAddition(AvatarVisualization.ADDITION_ID_GUIDE_STATUS_BUBBLE);
      this.addAddition(new GuideStatusBubble(AvatarVisualization.ADDITION_ID_GUIDE_STATUS_BUBBLE, this, guideStatus));
      changed = true;
    } else {
      if (this.getAddition(AvatarVisualization.ADDITION_ID_GUIDE_STATUS_BUBBLE) != null) {
        this.removeAddition(AvatarVisualization.ADDITION_ID_GUIDE_STATUS_BUBBLE);
        changed = true;
      }
    }
    if (model.getNumber(RoomObjectVariableEnum.AVATAR_IS_PLAYING_GAME) > 0) {
      if (this.getAddition(AvatarVisualization.ADDITION_ID_GAME_CLICK_TARGET) == null) {
        this.addAddition(new GameClickTarget(AvatarVisualization.ADDITION_ID_GAME_CLICK_TARGET));
      }
      changed = true;
    } else {
      if (this.getAddition(AvatarVisualization.ADDITION_ID_GAME_CLICK_TARGET) != null) {
        this.removeAddition(AvatarVisualization.ADDITION_ID_GAME_CLICK_TARGET);
      }
    }
    let numberValue = AvatarVisualization.truncateToInt(model.getNumber(RoomObjectVariableEnum.AVATAR_NUMBER_VALUE));
    if (numberValue > 0) {
      if (this.getAddition(AvatarVisualization.ADDITION_ID_NUMBER_BUBBLE) == null) {
        this.addAddition(new NumberBubble(AvatarVisualization.ADDITION_ID_NUMBER_BUBBLE, numberValue, this));
      }
      changed = true;
    } else {
      if (this.getAddition(AvatarVisualization.ADDITION_ID_NUMBER_BUBBLE) != null) {
        this.removeAddition(AvatarVisualization.ADDITION_ID_NUMBER_BUBBLE);
        changed = true;
      }
    }
    let habbiconId = AvatarVisualization.truncateToInt(model.getNumber(RoomObjectVariableEnum.AVATAR_HABBICON));
    let triggerSequence = AvatarVisualization.truncateToInt(
      model.getNumber(RoomObjectVariableEnum.AVATAR_HABBICON_TRIGGER_SEQUENCE),
    );
    let stackedAdditions = this.getStackedAdditions(habbiconId > 0);
    let habbicon = stackedAdditions?.habbicon ?? null;
    if (habbiconId > 0) {
      if (habbicon == null || habbicon.habbiconId !== habbiconId || habbicon.triggerSequence !== triggerSequence) {
        stackedAdditions.setHabbicon(
          new HabbiconBubble(AvatarVisualization.ADDITION_ID_HABBICON_BUBBLE, habbiconId, triggerSequence, this),
        );
      }
      changed = true;
    } else {
      if (habbicon != null) {
        stackedAdditions.clearHabbicon();
        if (stackedAdditions.isEmpty) {
          this.removeAddition(AvatarVisualization.ADDITION_ID_STACKED_ADDITIONS);
        }
        changed = true;
      }
    }
    if (
      this.reconcileVariableFxStatuses(
        TypeCast.as({
          value: model.getObject(RoomObjectVariableEnum.VARIABLE_FX_STATUSES),
          classType: VariableFxStatusModelData,
        }),
      )
    ) {
      changed = true;
    }
    let habbiconSpinOffset = AvatarVisualization.truncateToInt(
      model.getNumber(RoomObjectVariableEnum.AVATAR_HABBICON_SPIN_OFFSET),
    );
    if (habbiconSpinOffset !== this._habbiconSpinOffset) {
      this._habbiconSpinOffset = habbiconSpinOffset;
      changed = true;
    }
    if (this._expressionType > 0) {
      if (this.getAddition(AvatarVisualization.ADDITION_ID_EXPRESSION) == null) {
        this.addAddition(
          ExpressionAdditionFactory.make(AvatarVisualization.ADDITION_ID_EXPRESSION, this._expressionType, this),
        );
      }
    } else {
      if (this.getAddition(AvatarVisualization.ADDITION_ID_EXPRESSION) != null) {
        this.removeAddition(AvatarVisualization.ADDITION_ID_EXPRESSION);
      }
    }
    return changed;
  }
  updateFigure(figure) {
    return this._figure === figure ? false : ((this._figure = figure), this.resetImages(), true);
  }
  reconcileVariableFxStatuses(variableFxStatusModelData) {
    let hasStatuses =
      variableFxStatusModelData != null &&
      variableFxStatusModelData.statusesByConfig.length > 0 &&
      this._roomData != null &&
      this._roomData.variableFxVisualizationManager != null;
    let stackedAdditions = this.getStackedAdditions(hasStatuses);
    return stackedAdditions == null
      ? false
      : this._variableFxStackController.reconcile(
          variableFxStatusModelData,
          this._roomData?.variableFxVisualizationManager ?? null,
          this._roomData?.variableFxAssetProvider ?? null,
          this._roomData?.variableFxRendererRegistry ?? null,
          stackedAdditions.stack,
          StackedAdditions.LAYER_VARIABLE_FX,
          getTimer(),
        );
  }
  getStackedAdditions(create) {
    let stackedAdditions = TypeCast.as({
      value: this.getAddition(AvatarVisualization.ADDITION_ID_STACKED_ADDITIONS),
      classType: StackedAdditions,
    });
    if (stackedAdditions == null && create) {
      stackedAdditions = new StackedAdditions(AvatarVisualization.ADDITION_ID_STACKED_ADDITIONS, this);
      this.addAddition(stackedAdditions);
    }
    return stackedAdditions;
  }
  removeStackedAdditionsIfEmpty() {
    let stackedAdditions = this.getStackedAdditions(false);
    return stackedAdditions == null || !stackedAdditions.isEmpty
      ? false
      : (this.removeAddition(AvatarVisualization.ADDITION_ID_STACKED_ADDITIONS), (this._forceUpdate = true), true);
  }
  updateIsBlocked(isBlocked) {
    return this._isBlocked === isBlocked ? false : ((this._isBlocked = isBlocked), this.resetImages(), true);
  }
  resetImages() {
    this._cachedFigureBounds = null;
    this._highlightedAvatarBitmap?.dispose();
    this._highlightedAvatarBitmap = null;
    for (let avatar of this._avatars.getValues()) avatar.dispose();
    for (let cachedEffect of this._cachedAvatarEffects.getValues()) cachedEffect.dispose();
    this._avatars.reset();
    this._cachedAvatarEffects.reset();
    this._activeAvatarImage = null;
    for (let i = 0; i < this.spriteCount; i++) {
      let sprite = this.getSprite(i);
      if (sprite != null) {
        sprite.asset = null;
        sprite.nativeTexture = null;
        sprite.filters = null;
        sprite.visible = false;
        sprite.alpha = 255;
      }
    }
  }
  validateActions(scale) {
    if (scale < 48) {
      this._isBlinking = false;
    }
    this._postureOffset = this._posture === "sit" || this._posture === "lay" ? scale / 2 : 0;
    this._layInside = this._posture === "lay" && Number.parseInt(this._postureParameter, 10) < 0;
    this._isLaying = this._posture === "lay";
  }
  getAvatarImage(scale, effectType, forFigureBounds = false) {
    let cacheKey = forFigureBounds ? `figureBounds-${this._gender}-${scale}` : `avatarImage${scale}`;
    let avatarImage;
    if (effectType === 0) {
      avatarImage = this._avatars.getValue(cacheKey);
    } else {
      cacheKey += `-${effectType}`;
      avatarImage = this._cachedAvatarEffects.getValue(cacheKey);
      avatarImage?.forceActionUpdate();
    }
    return (
      avatarImage ??
      ((avatarImage =
        this._avatarVisualizationData?.getAvatar(this._figure, scale, this._gender, this, this, this._isBlocked) ??
        null),
      avatarImage == null
        ? null
        : (effectType === 0
            ? this._avatars.add(cacheKey, avatarImage)
            : (this._cachedAvatarEffects.length >= AvatarVisualization.MAX_EFFECT_CACHE &&
                this._cachedAvatarEffects.remove(this._cachedAvatarEffects.getKey(0) ?? "")?.dispose(),
              this._cachedAvatarEffects.add(cacheKey, avatarImage)),
          avatarImage))
    );
  }
  updateObject(roomObject, roomGeometry, update, forceUpdate = false) {
    if (
      !forceUpdate &&
      this._objectUpdateId === roomObject.getUpdateID() &&
      this._geometryUpdateId === roomGeometry.updateId
    )
      return false;
    let changed = update;
    let bodyAngle = ((((roomObject.getDirection()?.x ?? 0) - roomGeometry.direction.x) % 360) + 360) % 360;
    if (this._posture === "sit" && this._figureCanStandUp) {
      bodyAngle -= (bodyAngle % 90) - 45;
    }
    let headAngle = this._posture === "float" ? bodyAngle : this._headAngle - roomGeometry.direction.x;
    headAngle = ((headAngle % 360) + 360) % 360;
    if (
      (this._posture === "sit" && this._figureCanStandUp) ||
      this._posture === AvatarAction.POSTURE_SNOWWAR_DIE_BACK ||
      this._posture === AvatarAction.POSTURE_SNOWWAR_DIE_FRONT
    ) {
      headAngle -= (headAngle % 90) - 45;
    }
    if (bodyAngle !== this._roomRelativeBodyAngle || headAngle !== this._roomRelativeHeadAngle) {
      this._roomRelativeBodyAngle = bodyAngle;
      this._roomRelativeHeadAngle = headAngle;
      this._cachedFigureBounds = null;
    }
    if (this._habbiconSpinOffset !== 0) {
      bodyAngle = AvatarVisualization.normalizeDirectionAngle(bodyAngle + this._habbiconSpinOffset);
      headAngle = AvatarVisualization.normalizeDirectionAngle(headAngle + this._habbiconSpinOffset);
    }
    if (bodyAngle !== this._bodyAngle || forceUpdate) {
      changed = true;
      this._bodyAngle = bodyAngle;
      this._activeAvatarImage?.setDirectionAngle(
        AvatarSetType.FULL,
        AvatarVisualization.toAvatarDirectionAngle(bodyAngle),
      );
    }
    if (headAngle !== this._renderedHeadAngle || forceUpdate) {
      changed = true;
      this._renderedHeadAngle = headAngle;
      if (this._renderedHeadAngle !== this._bodyAngle) {
        this._activeAvatarImage?.setDirectionAngle(
          AvatarSetType.HEAD,
          AvatarVisualization.toAvatarDirectionAngle(headAngle),
        );
      }
    }
    this._objectUpdateId = roomObject.getUpdateID();
    this._geometryUpdateId = roomGeometry.updateId;
    return changed;
  }
  updateShadow(scale) {
    let sprite = this.getSprite(AvatarVisualization.SPRITE_INDEX_SHADOW);
    if (sprite == null || this._activeAvatarImage == null) return;
    sprite.skipMouseHandling = this._wiredClickThrough;
    let shadowVisible =
      this._posture === AvatarAction.POSTURE_WALK ||
      this._posture === AvatarAction.POSTURE_STAND ||
      (this._posture === AvatarAction.POSTURE_SIT && this._figureCanStandUp);
    if (
      this._effectType === AvatarVisualization.SNOWBOARDING_EFFECT ||
      this._effectType === AvatarVisualization.FREEZE_EFFECT
    ) {
      shadowVisible = false;
    }
    if (!shadowVisible) {
      sprite.visible = false;
      return;
    }
    sprite.visible = true;
    if (scale < 48) {
      sprite.libraryAssetName = "sh_std_sd_1_0_0";
      this._shadowAsset = this._activeAvatarImage.getAsset(sprite.libraryAssetName);
      sprite.offsetX = -8;
      sprite.offsetY = this._figureCanStandUp ? 6 : -3;
    } else {
      sprite.libraryAssetName = "h_std_sd_1_0_0";
      this._shadowAsset = this._activeAvatarImage.getAsset(sprite.libraryAssetName);
      sprite.offsetX = -17;
      sprite.offsetY = this._figureCanStandUp ? 10 : -7;
    }
    let nativeTexture = this._shadowAsset?.nativeTexture ?? null;
    if (nativeTexture == null) {
      sprite.visible = false;
      return;
    }
    sprite.asset = null;
    sprite.nativeTexture = nativeTexture;
    sprite.alpha = 50 * this._alphaMultiplier * this._wiredAlphaMultiplier;
    sprite.relativeDepth = 1;
  }
  updateActions(avatarImage) {
    avatarImage.initActionAppends();
    avatarImage.appendAction(AvatarAction.POSTURE, this._posture, this._postureParameter);
    if (this._gesture > 0) {
      avatarImage.appendAction(AvatarAction.GESTURE, AvatarAction.getGesture(this._gesture));
    }
    if (this._danceStyle > 0) {
      avatarImage.appendAction(AvatarAction.DANCE, this._danceStyle);
    }
    if (this._signType > -1) {
      avatarImage.appendAction(AvatarAction.SIGN, this._signType);
    }
    if (this._carryObject > 0) {
      avatarImage.appendAction(AvatarAction.CARRY_OBJECT, this._carryObject);
    }
    if (this._useObject > 0) {
      avatarImage.appendAction(AvatarAction.USE_OBJECT, this._useObject);
    }
    if (this._isTalking) {
      avatarImage.appendAction(AvatarAction.TALK);
    }
    if (this._isSleeping || this._isBlinking) {
      avatarImage.appendAction(AvatarAction.SLEEP);
    }
    if (this._expressionType > 0) {
      let expression = AvatarAction.getExpression(this._expressionType);
      if (expression.length > 0) {
        if (expression === AvatarAction.EXPRESSION_JUMP) {
          avatarImage.appendAction(AvatarAction.EXPRESSION_JUMP, 2);
        } else {
          if (expression === AvatarAction.EXPRESSION_67) {
            avatarImage.appendAction(AvatarAction.DANCE, "sixseven");
          } else {
            avatarImage.appendAction(expression);
          }
        }
      }
    }
    if (this._effectType > 0) {
      avatarImage.appendAction(AvatarAction.EFFECT, this._effectType);
    }
    avatarImage.endActionAppends();
    this._avatarVisualizationIsAnimating = avatarImage.isAnimating();
    let extraSpriteCount = 0;
    for (let sprite of this._activeAvatarImage?.getSprites() ?? [])
      if (sprite.id !== AvatarVisualization.AVATAR_SPRITE_TAG) {
        extraSpriteCount++;
      }
    this._extraSpritesStartIndex = AvatarVisualization.INITIAL_RESERVED_SPRITES + extraSpriteCount;
    if (this._extraSpritesStartIndex !== this.spriteCount) {
      this.createSprites(this._extraSpritesStartIndex);
    }
    for (let sprite of this._additions?.getValues() ?? []) this.addSprite();
  }
  updateAvatarSprite(scale) {
    let sprite = this.getSprite(AvatarVisualization.SPRITE_INDEX_AVATAR);
    if (sprite == null || this._activeAvatarImage == null) return;
    let canvasOffsets = AvatarVisualization.getCanvasOffsetsOrDefault(this._activeAvatarImage);
    // patch 009-camera-avatar-depth
    if (!sprite.libraryAssetName) {
      sprite.libraryAssetName = this.object.getAvatarLibraryAssetName();
    }
    // end patch 009-camera-avatar-depth
    let highlighted = this._mouseHighlight > 0 || this._variableHolderHighlight;
    let imageWithCroppedTop = this._activeAvatarImage.getImageWithCroppedTop(AvatarSetType.FULL, highlighted);
    if (imageWithCroppedTop != null) {
      try {
        if (this._mouseHighlight > 0)
          imageWithCroppedTop.applyFilter(
            imageWithCroppedTop,
            imageWithCroppedTop.rect,
            new FlashPoint(0, 0),
            new GlowFilter(16777215, 1, 6, 6),
          );
        else if (this._variableHolderHighlight)
          for (let filter of AvatarVisualization.VARIABLE_HOLDER_HIGHLIGHT_FILTERS)
            imageWithCroppedTop.applyFilter(
              imageWithCroppedTop,
              imageWithCroppedTop.rect,
              new FlashPoint(0, 0),
              filter,
            );
      } catch (error) {
        throw (highlighted && imageWithCroppedTop.dispose(), error);
      }
      let highlightedAvatarBitmap = this._highlightedAvatarBitmap;
      this._highlightedAvatarBitmap = highlighted ? imageWithCroppedTop : null;
      sprite.asset = imageWithCroppedTop;
      sprite.nativeTexture = null;
      highlightedAvatarBitmap?.dispose();
    }
    if (sprite.asset != null) {
      sprite.offsetX = AvatarVisualization.truncateToInt(
        -scale / 2 + canvasOffsets[0] - (sprite.asset.width - scale) / 2,
      );
      sprite.offsetY = this.calculateImageOffsetY(sprite.asset.height, scale, canvasOffsets[1]);
      sprite.relativeDepth = this.getAvatarSpriteDepth(canvasOffsets[2]);
      if (this._activeAvatarImage.isPlaceholder()) {
        sprite.color = this._activeAvatarImage.isBlocked() ? 6710886 : 16777215;
      } else {
        sprite.color = 16777215;
      }
      sprite.alpha =
        (this._activeAvatarImage.isPlaceholder() || this._activeAvatarImage.isBlocked() ? 150 : 255) *
        this._alphaMultiplier *
        this._wiredAlphaMultiplier;
      sprite.skipMouseHandling = this._wiredClickThrough;
      sprite.spriteType = this._isOwnAvatar ? RoomObjectSpriteType.AVATAR_OWN : RoomObjectSpriteType.AVATAR;
      sprite.tag = AvatarVisualization.AVATAR_SPRITE_TAG;
      sprite.alphaTolerance = AlphaTolerance.MATCH_OPAQUE_PIXELS;
      sprite.blendMode = BlendMode.NORMAL;
      sprite.filters = null;
      sprite.flipH = false;
      sprite.visible = true;
    } else {
      sprite.visible = false;
    }
    let addition = this.getAddition(AvatarVisualization.ADDITION_ID_TYPING);
    if (addition instanceof TypingBubble) {
      addition.relativeDepth = this._isLaying
        ? AvatarVisualization.AVATAR_SPRITE_LAYING_DEPTH - 0.01 + canvasOffsets[2]
        : AvatarVisualization.AVATAR_SPRITE_DEFAULT_DEPTH - 0.01 + canvasOffsets[2];
    }
  }
  updateAvatarExtraSprites(scale) {
    let activeAvatarImage = this._activeAvatarImage;
    if (activeAvatarImage == null) return;
    let direction = activeAvatarImage.getDirection();
    let spriteIndex = AvatarVisualization.INITIAL_RESERVED_SPRITES;
    for (let imageSprite of activeAvatarImage.getSprites()) {
      if (imageSprite.id === AvatarVisualization.AVATAR_SPRITE_TAG) {
        let sprite = this.getSprite(AvatarVisualization.SPRITE_INDEX_AVATAR);
        if (sprite == null) continue;
        let layerData = activeAvatarImage.getLayerData(imageSprite);
        let avatarOffsetX = imageSprite.getDirectionOffsetX(direction);
        let avatarOffsetY = imageSprite.getDirectionOffsetY(direction);
        if (layerData != null) {
          avatarOffsetX += layerData.dx;
          avatarOffsetY += layerData.dy;
        }
        if (scale < 48) {
          avatarOffsetX /= 2;
          avatarOffsetY /= 2;
        }
        if (!this._figureCanStandUp) {
          sprite.offsetX += avatarOffsetX;
          sprite.offsetY += avatarOffsetY;
        }
        continue;
      }
      let sprite = this.getSprite(spriteIndex++);
      if (sprite == null) continue;
      sprite.alphaTolerance = AlphaTolerance.MATCH_NOTHING;
      sprite.visible = true;
      let offsetX = imageSprite.getDirectionOffsetX(direction);
      let offsetY = imageSprite.getDirectionOffsetY(direction);
      let directionOffsetZ = imageSprite.getDirectionOffsetZ(direction);
      let spriteDirection = imageSprite.hasDirections ? direction : 0;
      let animationFrame = 0;
      let layerData = activeAvatarImage.getLayerData(imageSprite);
      if (layerData != null) {
        animationFrame = layerData.animationFrame;
        offsetX += layerData.dx;
        offsetY += layerData.dy;
        spriteDirection += layerData.directionOffset;
      }
      if (scale < 48) {
        offsetX /= 2;
        offsetY /= 2;
      }
      if (spriteDirection < 0) {
        spriteDirection += 8;
      } else {
        if (spriteDirection > 7) {
          spriteDirection -= 8;
        }
      }
      let assetName = `${activeAvatarImage.getScale()}_${imageSprite.member}_${spriteDirection}_${animationFrame}`;
      let asset = activeAvatarImage.getAsset(assetName);
      let usesLargeAsset = false;
      if (asset == null && activeAvatarImage.getScale() === AvatarScaleType.SMALL) {
        assetName = `${AvatarScaleType.LARGE}_${imageSprite.member}_${spriteDirection}_${animationFrame}`;
        asset = activeAvatarImage.getAsset(assetName);
        usesLargeAsset = asset != null;
      }
      if (asset == null) {
        sprite.asset = null;
        sprite.nativeTexture = null;
        sprite.visible = false;
        continue;
      }
      let assetOffsetX = usesLargeAsset ? asset.offset.x / 2 : asset.offset.x;
      let assetOffsetY = usesLargeAsset ? asset.offset.y / 2 : asset.offset.y;
      let width = activeAvatarImage.getScale() === AvatarScaleType.SMALL ? 32 : 64;
      let texture = usesLargeAsset
        ? AvatarVisualization.getScaledTexture(asset.nativeTexture, 0.5)
        : asset.nativeTexture;
      if (texture != null) {
        sprite.asset = null;
        sprite.nativeTexture = texture;
        sprite.offsetX = -assetOffsetX - width / 2 + offsetX;
        sprite.offsetY =
          -assetOffsetY +
          offsetY +
          (imageSprite.hasStaticY
            ? (this._baseY * scale) / (2 * AvatarVisualization.BASE_Y_SCALE)
            : this._postureOffset);
        sprite.relativeDepth = this._isLaying
          ? AvatarVisualization.AVATAR_SPRITE_LAYING_DEPTH - 0.001 * this.spriteCount * directionOffsetZ
          : AvatarVisualization.AVATAR_SPRITE_DEFAULT_DEPTH - 0.001 * this.spriteCount * directionOffsetZ;
        sprite.alpha = 255 * this._alphaMultiplier * this._wiredAlphaMultiplier;
        sprite.blendMode = imageSprite.ink === 33 ? BlendMode.ADD : BlendMode.NORMAL;
      }
    }
  }
  getAvatarSpriteDepth(depthOffset) {
    let depth = this._isLaying
      ? this._layInside
        ? -0.5
        : AvatarVisualization.AVATAR_SPRITE_LAYING_DEPTH + depthOffset
      : AvatarVisualization.AVATAR_SPRITE_DEFAULT_DEPTH + depthOffset;
    if (this._isOwnAvatar) {
      depth -= AvatarVisualization.AVATAR_OWN_DEPTH_ADJUST;
    }
    return depth;
  }
  static getScaledTexture(texture, scale) {
    if (texture == null) return null;
    if (scale === 1) return texture;
    let cached = this._scaledTextureCache.get(texture);
    if (cached != null) return cached;
    let sprite = new Sprite(texture);
    sprite.scale.set(scale, scale);
    let scaledTexture = this.renderToTexture(
      sprite,
      Math.max(1, Math.round(texture.width * scale)),
      Math.max(1, Math.round(texture.height * scale)),
    );
    sprite.destroy();
    return scaledTexture == null
      ? null
      : (this._scaledTextureCache.set(texture, scaledTexture),
        texture.once("destroy", () => {
          this._scaledTextureCache.delete(texture);
          scaledTexture.destroy(true);
        }),
        scaledTexture);
  }
  static renderToTexture(container, width, height) {
    let applicationRenderer = getApplicationRenderer();
    if (applicationRenderer?.render == null) return null;
    let texture = RenderTexture.create({
      width: Math.max(1, Math.round(width)),
      height: Math.max(1, Math.round(height)),
    });
    applicationRenderer.render({ container, target: texture, clear: true });
    return texture;
  }
  updateWiredHighlight(roomObjectModel) {
    let number = roomObjectModel.getNumber(RoomObjectVariableEnum.FURNITURE_WIRED_HIGHLIGHT_TYPE);
    let highlightType = Number.isNaN(number) ? FurniHighlightType.OUTLINE : number | 0;
    let strength = FurnitureHighlightFilterFactory.quantizeStrength(
      roomObjectModel.getNumber(RoomObjectVariableEnum.FURNITURE_WIRED_HIGHLIGHT_STRENGTH),
    );
    let colorValue = roomObjectModel.getNumber(RoomObjectVariableEnum.FURNITURE_WIRED_HIGHLIGHT_COLOR);
    let color = Number.isNaN(colorValue) ? 16777215 : (colorValue | 0) & 16777215;
    return highlightType === this._wiredHighlightType &&
      strength === this._wiredHighlightStrength &&
      color === this._wiredHighlightColor
      ? false
      : ((highlightType !== this._wiredHighlightType || color !== this._wiredHighlightColor) &&
          (this._wiredHighlightFilterCache = {}),
        (this._wiredHighlightType = highlightType),
        (this._wiredHighlightStrength = strength),
        (this._wiredHighlightColor = color),
        (this._wiredHighlightFilters = this.getCachedWiredHighlightFilters()),
        true);
  }
  getCachedWiredHighlightFilters() {
    if (this._wiredHighlightStrength === 0) return null;
    let cacheKey = String(this._wiredHighlightStrength);
    let filters = this._wiredHighlightFilterCache[cacheKey];
    if (filters == null) {
      filters = FurnitureHighlightFilterFactory.create(
        this._wiredHighlightType,
        this._wiredHighlightColor,
        this._wiredHighlightStrength,
      );
      this._wiredHighlightFilterCache[cacheKey] = filters;
    }
    return filters;
  }
  updateWiredHighlightSprites() {
    let usesCompositeSilhouette = FurnitureHighlightFilterFactory.usesCompositeSilhouette(this._wiredHighlightType);
    let sprites = [];
    for (let i = 0; i < this._extraSpritesStartIndex; i++) {
      if (i === AvatarVisualization.SPRITE_INDEX_SHADOW) continue;
      let sprite = this.getSprite(i);
      if (sprite != null) {
        sprite.filters =
          usesCompositeSilhouette || sprite.blendMode === BlendMode.ADD ? null : this._wiredHighlightFilters;
        if (
          sprite.visible &&
          (sprite.asset != null || sprite.nativeTexture != null) &&
          sprite.alpha > 0 &&
          sprite.blendMode !== BlendMode.ADD
        ) {
          sprites.push(sprite);
        }
      }
    }
    if (!usesCompositeSilhouette) {
      this._highlightComposite.clear(true);
      return;
    }
    let sprite = this.getSprite(AvatarVisualization.SPRITE_INDEX_AVATAR);
    this._highlightComposite.update(
      sprites,
      this._wiredHighlightFilters,
      sprite == null ? 0 : sprite.alpha,
      this.object.getType(),
      this._bodyAngle,
      false,
      true,
    );
  }
  get additionalSpriteCount() {
    return this._highlightComposite == null ? 0 : 1;
  }
  getAdditionalSprite(index) {
    return (index | 0) === 0 && this._highlightComposite != null ? this._highlightComposite.sprite : null;
  }
};
