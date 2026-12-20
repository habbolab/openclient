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
  _recded2f7a0176e = 0;
  _r198fa39af81c34 = 0;
  _rb857253d1e1830 = null;
  _r3367f4d2839c8c = new Map();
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
  static truncateToInt(e) {
    return Number.isFinite(e) ? Math.trunc(e) : 0;
  }
  get disposed() {
    return this._disposed;
  }
  get angle() {
    return this._bodyAngle;
  }
  get figureBounds() {
    if (this._rb857253d1e1830 != null) return this._rb857253d1e1830.clone();
    if (this._activeAvatarImage == null) return new FlashRectangle();
    let avatarImage = this.getAvatarImage(this._visualizationScale, 0, true);
    if (avatarImage == null) return new FlashRectangle();
    avatarImage.setDirectionAngle(AvatarSetType.FULL, AvatarVisualization._r3542f28895aac5(this._recded2f7a0176e));
    avatarImage.initActionAppends();
    avatarImage.appendAction(AvatarAction.POSTURE, this._posture, this._postureParameter);
    avatarImage.endActionAppends();
    if (this._r198fa39af81c34 !== this._recded2f7a0176e && this._posture !== AvatarAction.POSTURE_LAY) {
      avatarImage.setDirectionAngle(AvatarSetType.HEAD, AvatarVisualization._r3542f28895aac5(this._r198fa39af81c34));
    }
    let image = avatarImage.getImage(AvatarSetType.FULL, false);
    if (image == null) return new FlashRectangle();
    let r = AvatarVisualization._r0a81b3452e032e(avatarImage);
    this._rb857253d1e1830 = image._r64ed5dc848d7dc(4278190080, 0, false);
    this._rb857253d1e1830.offset(
      Math.trunc(r[0] - image.width / 2),
      this._r39fa006fb0ced9(image.height, this._visualizationScale, r[1]),
    );
    return this._rb857253d1e1830.clone();
  }
  get _r0de73ce13c98cb() {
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
  static resolveHabbiconFacingDirection(e) {
    e = (((e | 0) % 8) + 8) % 8;
    return e <= 2 ? 1 : e >= 4 && e <= 6 ? -1 : 0;
  }
  static _r3542f28895aac5(e) {
    return AvatarVisualization.normalizeDirectionAngle(e - (135 - 22.5));
  }
  static _r0a81b3452e032e(e) {
    let canvasOffsets = e.getCanvasOffsets();
    return canvasOffsets != null && canvasOffsets.length >= 3
      ? canvasOffsets
      : AvatarVisualization.DEFAULT_CANVAS_OFFSETS;
  }
  _r39fa006fb0ced9(e, t, r) {
    let a = Math.trunc(-e + t / 4 + r + this._postureOffset);
    if (
      this._posture === AvatarAction.POSTURE_SNOWWAR_DIE_BACK ||
      this._posture === AvatarAction.POSTURE_SNOWWAR_DIE_FRONT
    ) {
      a = Math.trunc(a + (20 * t) / 32);
    }
    return a;
  }
  static normalizeDirectionAngle(e) {
    return (((e | 0) % 360) + 360) % 360;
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
      for (let e of this._additions.getValues()) e.dispose();
      this._additions = null;
    }
    this._r3367f4d2839c8c.clear();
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
    let r = null;
    if (sprite != null) {
      r = new RoomObjectSpriteData();
      r.alpha = sprite.alpha;
      r.x = sprite.offsetX;
      r.y = sprite.offsetY;
      r.name = sprite.assetName.length > 0 ? sprite.assetName : sprite.libraryAssetName;
      r.width = sprite.width;
      r.height = sprite.height;
      r.z = sprite.relativeDepth - this.getSprite(AvatarVisualization.SPRITE_INDEX_AVATAR).relativeDepth;
    }
    let serverRenderData = activeAvatarImage.getServerRenderData();
    let sprites = activeAvatarImage.getSprites();
    let direction = activeAvatarImage.getDirection();
    let d = 0;
    if (!this._figureCanStandUp)
      for (let f of sprites)
        if (f.id === AvatarVisualization.AVATAR_SPRITE_TAG) {
          d += f.getDirectionOffsetY(direction) + (activeAvatarImage.getLayerData(f)?.dy ?? 0);
        }
    if (r != null) {
      r.y -= d;
    }
    for (let f of sprites) {
      let roomObjectSpriteData = new RoomObjectSpriteData();
      let layerData = activeAvatarImage.getLayerData(f);
      let _ = 0;
      let u = f.getDirectionOffsetX(direction);
      let p = f.getDirectionOffsetY(direction);
      let directionOffsetZ = f.getDirectionOffsetZ(direction);
      let v = 0;
      if (f.hasDirections) {
        v = direction;
      }
      if (layerData != null) {
        _ = layerData.animationFrame;
        u += layerData.dx;
        p += layerData.dy;
        v += layerData.directionOffset;
      }
      let w = 64;
      if (w < 48) {
        u /= 2;
        p /= 2;
      }
      if (v < 0) {
        v += 8;
      } else {
        if (v > 7) {
          v -= 8;
        }
      }
      let I = `${activeAvatarImage.getScale()}_${f.member}_${v}_${_}`;
      let asset = activeAvatarImage.getAsset(I);
      if (asset == null) continue;
      roomObjectSpriteData.x = -asset.offset.x - w / 2 + u;
      roomObjectSpriteData.y = -asset.offset.y + p - d;
      if (f.hasStaticY) {
        roomObjectSpriteData.y += (this._baseY * w) / (2 * AvatarVisualization.BASE_Y_SCALE);
      }
      if (f.ink === 33) {
        roomObjectSpriteData.blendMode = BlendMode.ADD;
      }
      roomObjectSpriteData.name = I;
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
      let f = String(avatarSpriteData.reds[0] ?? "");
      for (let l of serverRenderData)
        if (!l.name.startsWith("h_std_fx") && !l.name.startsWith("h_std_sd")) {
          l.color = f;
        }
    }
    if (r != null) {
      serverRenderData.push(r);
    }
    return serverRenderData;
  }
  getAvatarRendererAsset(e) {
    return this._avatarVisualizationData?.getAvatarRendererAsset(e) ?? null;
  }
  avatarImageReady(e) {
    this._forceUpdate = true;
  }
  avatarEffectReady(e) {
    this._forceUpdate = true;
  }
  addAddition(gameClickTarget) {
    if (this._additions == null) {
      this._additions = new HabboMap();
    }
    if (this._additions.hasKey(gameClickTarget.id))
      throw new Error(`Avatar addition with index ${gameClickTarget.id} already exists!`);
    this._additions.add(gameClickTarget.id, gameClickTarget);
    this._r3367f4d2839c8c.set(gameClickTarget.id, 255);
    return gameClickTarget;
  }
  removeEmptyStackedAdditions(e, t) {
    this._r3367f4d2839c8c.set(e.id, t.alpha);
    t.alpha = Math.trunc(t.alpha * this._wiredAlphaMultiplier);
  }
  getAddition(e) {
    return this._additions?.getValue(e) ?? null;
  }
  get _rbba2da77c47647() {
    return this.getSprite(AvatarVisualization.SPRITE_INDEX_SHADOW);
  }
  get _rb49ae01c466f8d() {
    let addition = this.getAddition(AvatarVisualization.ADDITION_ID_TYPING);
    return addition == null || this._additions == null
      ? null
      : this.getSprite(this._extraSpritesStartIndex + this._additions.indexOf(addition));
  }
  get _rd11e6b88400b14() {
    return this._highlightedAvatarBitmap == null
      ? null
      : (this._activeAvatarImage?.getImageWithCroppedTop(AvatarSetType.FULL, false) ?? null);
  }
  removeAddition(e) {
    let addition = this.getAddition(e);
    if (!(addition == null || this._additions == null)) {
      this._additions.remove(e);
      this._r3367f4d2839c8c.delete(e);
      addition.dispose();
    }
  }
  update(roomGeometry, t, r, a) {
    let object = this.object;
    let model = object?.getModel();
    if (object == null || model == null || this._avatarVisualizationData == null) return;
    if (--this._actionCacheCleanupCountdown <= 0 && this._activeAvatarImage != null) {
      this._activeAvatarImage.disposeInactiveActionCache();
      this._actionCacheCleanupCountdown = 500;
    }
    let d = t >= this._lastAnimationUpdateTime + this._animationUpdateIntervalMs;
    if (d) {
      this._lastAnimationUpdateTime += this._animationUpdateIntervalMs;
      if (this._lastAnimationUpdateTime + this._animationUpdateIntervalMs < t) {
        this._lastAnimationUpdateTime = t - this._animationUpdateIntervalMs;
      }
    }
    let scale = roomGeometry.scale;
    let f = false;
    let l = false;
    let b = false;
    let effectType = this._effectType;
    let alphaMultiplier = this._alphaMultiplier;
    let wiredAlphaMultiplier = this._wiredAlphaMultiplier;
    let m = false;
    let v = false;
    let w = this.updateModel(model, scale, r);
    let I = this.updateWiredHighlight(model);
    if (this._forceUpdate) {
      this.resetImages();
      this._forceUpdate = false;
    }
    if (w || scale !== this._visualizationScale || this._activeAvatarImage == null) {
      if (scale !== this._visualizationScale) {
        l = true;
        this._rb857253d1e1830 = null;
        this.validateActions(scale);
      }
      if (effectType !== this._effectType) {
        m = true;
      }
      if (alphaMultiplier !== this._alphaMultiplier || wiredAlphaMultiplier !== this._wiredAlphaMultiplier) {
        v = true;
      }
      if (l || this._activeAvatarImage == null || m || v) {
        this._activeAvatarImage = this.getAvatarImage(scale, this._effectType);
        if (this._activeAvatarImage == null) return;
        f = true;
      }
      if (this._activeAvatarImage == null) return;
      if (m && this._activeAvatarImage.animationHasResetOnToggle) {
        this._activeAvatarImage.resetAnimationFrameCounter();
      }
      this.updateShadow(scale);
      b = this.updateObject(object, roomGeometry, r, true);
      this.updateActions(this._activeAvatarImage);
      if (this._additions != null) {
        let R = this._extraSpritesStartIndex;
        for (let k of this._additions.getValues()) {
          let sprite = this.getSprite(R++);
          if (sprite != null) {
            sprite.alpha = this._r3367f4d2839c8c.get(k.id) ?? 255;
            k.update(sprite, scale);
            this.removeEmptyStackedAdditions(k, sprite);
            sprite.skipMouseHandling = this._wiredClickThrough;
          }
        }
      }
      this._visualizationScale = scale;
    } else b = this.updateObject(object, roomGeometry, r);
    if (d && this._additions != null) {
      let R = this._extraSpritesStartIndex;
      for (let k of this._additions.getValues()) {
        let sprite = this.getSprite(R++);
        if (sprite != null) {
          sprite.alpha = this._r3367f4d2839c8c.get(k.id) ?? 255;
          if (k.animate(sprite)) {
            this.increaseUpdateId();
          }
          this.removeEmptyStackedAdditions(k, sprite);
        }
      }
      if (this._r4850525e341099()) {
        this.increaseUpdateId();
      }
    }
    let C = b || w || l;
    let E = (this._avatarVisualizationIsAnimating || this._forcedAnimFrames > 0) && r && d;
    if (C) {
      this._forcedAnimFrames = AvatarVisualization.ANIMATION_FRAME_UPDATE_INTERVAL;
    }
    if (!C && !E) {
      if (I) {
        this.updateWiredHighlightSprites();
        this.increaseUpdateId();
      }
      return;
    }
    this.increaseUpdateId();
    if (d) {
      this._forcedAnimFrames--;
      this._updatesUntilFrameUpdate--;
    }
    if (this._updatesUntilFrameUpdate <= 0 || l || w || f) {
      this._activeAvatarImage?.updateAnimationByFrames(1);
      this._updatesUntilFrameUpdate = AvatarVisualization.ANIMATION_FRAME_UPDATE_INTERVAL;
    } else {
      if (I) {
        this.updateWiredHighlightSprites();
      }
      return;
    }
    this.updateAvatarSprite(scale);
    this.updateAvatarExtraSprites(scale);
    this.updateWiredHighlightSprites();
  }
  updateModel(roomObjectModel, t, r) {
    let updateId = this._roomData?.variableFxVisualizationManager?.updateId ?? -1;
    if (roomObjectModel.getUpdateID() === this._modelUpdateId && updateId === this._variableFxManagerUpdateId)
      return false;
    let s = false;
    let truncateToInt = AvatarVisualization.truncateToInt;
    let d = __name((k, S, G) => (k === G ? false : (S(k), true)), "setIfChanged");
    if (
      d(
        roomObjectModel.getNumber(RoomObjectVariableEnum.AVATAR_TALK) > 0 && r,
        (isTalking) => {
          this._isTalking = isTalking;
        },
        this._isTalking,
      )
    ) {
      s = true;
    }
    let c = truncateToInt(roomObjectModel.getNumber(RoomObjectVariableEnum.AVATAR_EXPRESSION));
    if (c !== this._expressionType) {
      this._expressionType = c;
      s = true;
    }
    if (
      d(
        roomObjectModel.getNumber(RoomObjectVariableEnum.AVATAR_SLEEP) > 0,
        (isSleeping) => {
          this._isSleeping = isSleeping;
        },
        this._isSleeping,
      )
    ) {
      s = true;
    }
    if (
      d(
        roomObjectModel.getNumber(RoomObjectVariableEnum.AVATAR_BLINK) > 0 && r,
        (isBlinking) => {
          this._isBlinking = isBlinking;
        },
        this._isBlinking,
      )
    ) {
      s = true;
    }
    let f = truncateToInt(roomObjectModel.getNumber(RoomObjectVariableEnum.AVATAR_GESTURE));
    if (f !== this._gesture) {
      this._gesture = f;
      s = true;
    }
    let string = roomObjectModel.getString(RoomObjectVariableEnum.AVATAR_POSTURE);
    if (string !== this._posture) {
      this._posture = string;
      this._rb857253d1e1830 = null;
      s = true;
    }
    let string2 = roomObjectModel.getString(RoomObjectVariableEnum.AVATAR_POSTURE_PARAMETER);
    if (string2 !== this._postureParameter) {
      this._postureParameter = string2;
      this._rb857253d1e1830 = null;
      s = true;
    }
    if (
      d(
        roomObjectModel.getNumber(RoomObjectVariableEnum.AVATAR_CAN_STAND_UP) > 0,
        (figureCanStandUp) => {
          this._figureCanStandUp = figureCanStandUp;
        },
        this._figureCanStandUp,
      )
    ) {
      s = true;
    }
    let _ = truncateToInt(
      roomObjectModel.getNumber(RoomObjectVariableEnum.AVATAR_VERTICAL_OFFSET) * AvatarVisualization.BASE_Y_SCALE,
    );
    if (_ !== this._baseY) {
      this._baseY = _;
      s = true;
    }
    let u = truncateToInt(roomObjectModel.getNumber(RoomObjectVariableEnum.AVATAR_DANCE));
    if (u !== this._danceStyle) {
      this._danceStyle = u;
      s = true;
    }
    let p = truncateToInt(roomObjectModel.getNumber(RoomObjectVariableEnum.AVATAR_EFFECT));
    if (p !== this._effectType) {
      this._effectType = p;
      s = true;
    }
    let m = truncateToInt(roomObjectModel.getNumber(RoomObjectVariableEnum.AVATAR_CARRY_OBJECT));
    if (m !== this._carryObject) {
      this._carryObject = m;
      s = true;
    }
    let v = m > 0 && roomObjectModel.getNumber(RoomObjectVariableEnum.AVATAR_USE_OBJECT) > 0 ? m : 0;
    if (v !== this._useObject) {
      this._useObject = v;
      s = true;
    }
    let w = truncateToInt(roomObjectModel.getNumber(RoomObjectVariableEnum.HEAD_DIRECTION));
    if (w !== this._headAngle) {
      this._headAngle = w;
      s = true;
    }
    let number = roomObjectModel.getNumber(RoomObjectVariableEnum.FURNITURE_WIRED_TRANSPARENCY);
    let C = Number.isNaN(number) ? 1 : 1 - Math.max(0, Math.min(100, number)) / 100;
    let W = roomObjectModel.getNumber(RoomObjectVariableEnum.FURNITURE_WIRED_CLICK_THROUGH) > 0;
    if (C !== this._wiredAlphaMultiplier || W !== this._wiredClickThrough) {
      this._wiredAlphaMultiplier = C;
      this._wiredClickThrough = W;
      s = true;
    }
    let E = roomObjectModel.getNumber(RoomObjectVariableEnum.AVATAR_ALPHA_MULTIPLIER);
    if (Number.isNaN(E)) {
      E = 1;
    }
    if (E !== this._alphaMultiplier) {
      this._alphaMultiplier = E;
      s = true;
    }
    s = this.updateAdditions(roomObjectModel, t) || s;
    this.validateActions(t);
    let string3 = roomObjectModel.getString(RoomObjectVariableEnum.AVATAR_GENDER);
    if (string3 !== this._gender) {
      this._gender = string3;
      this._rb857253d1e1830 = null;
      s = true;
    }
    if (this.updateFigure(roomObjectModel.getString(RoomObjectVariableEnum.AVATAR_FIGURE))) {
      s = true;
    }
    if (roomObjectModel.hasNumber(RoomObjectVariableEnum.AVATAR_SIGN)) {
      let k = truncateToInt(roomObjectModel.getNumber(RoomObjectVariableEnum.AVATAR_SIGN));
      if (k !== this._signType) {
        this._signType = k;
        s = true;
      }
    }
    if (
      roomObjectModel.hasNumber(RoomObjectVariableEnum.AVATAR_BLOCKED) &&
      this.updateIsBlocked(roomObjectModel.getNumber(RoomObjectVariableEnum.AVATAR_BLOCKED) > 0)
    ) {
      s = true;
    }
    if (
      d(
        roomObjectModel.getNumber(RoomObjectVariableEnum.AVATAR_HIGHLIGHT_ENABLE) > 0,
        (mouseHighlightEnabled) => {
          this._mouseHighlightEnabled = mouseHighlightEnabled;
        },
        this._mouseHighlightEnabled,
      )
    ) {
      s = true;
    }
    if (this._mouseHighlightEnabled) {
      let k = truncateToInt(roomObjectModel.getNumber(RoomObjectVariableEnum.AVATAR_MOUSE_HIGHLIGHT));
      if (k !== this._mouseHighlight) {
        this._mouseHighlight = k;
        s = true;
      }
    }
    if (
      d(
        roomObjectModel.getNumber(RoomObjectVariableEnum.AVATAR_WIRED_VARIABLE_HOLDER_HIGHLIGHT) > 0,
        (variableHolderHighlight) => {
          this._variableHolderHighlight = variableHolderHighlight;
        },
        this._variableHolderHighlight,
      )
    ) {
      s = true;
    }
    if (
      d(
        roomObjectModel.getNumber(RoomObjectVariableEnum.AVATAR_OWN_USER) > 0,
        (isOwnAvatar) => {
          this._isOwnAvatar = isOwnAvatar;
        },
        this._isOwnAvatar,
      )
    ) {
      s = true;
    }
    this._modelUpdateId = roomObjectModel.getUpdateID();
    this._variableFxManagerUpdateId = updateId;
    return s;
  }
  updateAdditions(e, t) {
    let r = false;
    let addition = this.getAddition(AvatarVisualization.ADDITION_ID_IDLE);
    if (this._isSleeping) {
      if (addition == null) {
        this.addAddition(new FloatingIdleZ(AvatarVisualization.ADDITION_ID_IDLE, this));
      }
      r = true;
    } else {
      if (addition != null) {
        this.removeAddition(AvatarVisualization.ADDITION_ID_IDLE);
      }
    }
    if (e.getNumber(RoomObjectVariableEnum.AVATAR_IS_MUTED) > 0) {
      if (this.getAddition(AvatarVisualization.ADDITION_ID_MUTED_BUBBLE) == null) {
        this.addAddition(new MutedBubble(AvatarVisualization.ADDITION_ID_MUTED_BUBBLE, this));
      }
      this.removeAddition(AvatarVisualization.ADDITION_ID_TYPING);
      r = true;
    } else {
      if (this.getAddition(AvatarVisualization.ADDITION_ID_MUTED_BUBBLE) != null) {
        this.removeAddition(AvatarVisualization.ADDITION_ID_MUTED_BUBBLE);
        r = true;
      }
      if (e.getNumber(RoomObjectVariableEnum.AVATAR_IS_TYPING) > 0) {
        if (this.getAddition(AvatarVisualization.ADDITION_ID_TYPING) == null) {
          this.addAddition(new TypingBubble(AvatarVisualization.ADDITION_ID_TYPING, this));
          r = true;
        }
      } else {
        if (this.getAddition(AvatarVisualization.ADDITION_ID_TYPING) != null) {
          this.removeAddition(AvatarVisualization.ADDITION_ID_TYPING);
          r = true;
        }
      }
    }
    let o = AvatarVisualization.truncateToInt(e.getNumber(RoomObjectVariableEnum.AVATAR_GUIDE_STATUS));
    if (o !== AvatarGuideStatus.NONE) {
      this.removeAddition(AvatarVisualization.ADDITION_ID_GUIDE_STATUS_BUBBLE);
      this.addAddition(new GuideStatusBubble(AvatarVisualization.ADDITION_ID_GUIDE_STATUS_BUBBLE, this, o));
      r = true;
    } else {
      if (this.getAddition(AvatarVisualization.ADDITION_ID_GUIDE_STATUS_BUBBLE) != null) {
        this.removeAddition(AvatarVisualization.ADDITION_ID_GUIDE_STATUS_BUBBLE);
        r = true;
      }
    }
    if (e.getNumber(RoomObjectVariableEnum.AVATAR_IS_PLAYING_GAME) > 0) {
      if (this.getAddition(AvatarVisualization.ADDITION_ID_GAME_CLICK_TARGET) == null) {
        this.addAddition(new GameClickTarget(AvatarVisualization.ADDITION_ID_GAME_CLICK_TARGET));
      }
      r = true;
    } else {
      if (this.getAddition(AvatarVisualization.ADDITION_ID_GAME_CLICK_TARGET) != null) {
        this.removeAddition(AvatarVisualization.ADDITION_ID_GAME_CLICK_TARGET);
      }
    }
    let d = AvatarVisualization.truncateToInt(e.getNumber(RoomObjectVariableEnum.AVATAR_NUMBER_VALUE));
    if (d > 0) {
      if (this.getAddition(AvatarVisualization.ADDITION_ID_NUMBER_BUBBLE) == null) {
        this.addAddition(new NumberBubble(AvatarVisualization.ADDITION_ID_NUMBER_BUBBLE, d, this));
      }
      r = true;
    } else {
      if (this.getAddition(AvatarVisualization.ADDITION_ID_NUMBER_BUBBLE) != null) {
        this.removeAddition(AvatarVisualization.ADDITION_ID_NUMBER_BUBBLE);
        r = true;
      }
    }
    let c = AvatarVisualization.truncateToInt(e.getNumber(RoomObjectVariableEnum.AVATAR_HABBICON));
    let f = AvatarVisualization.truncateToInt(e.getNumber(RoomObjectVariableEnum.AVATAR_HABBICON_TRIGGER_SEQUENCE));
    let stackedAdditions = this.getStackedAdditions(c > 0);
    let habbicon = stackedAdditions?.habbicon ?? null;
    if (c > 0) {
      if (habbicon == null || habbicon.habbiconId !== c || habbicon.triggerSequence !== f) {
        stackedAdditions.setHabbicon(new HabbiconBubble(AvatarVisualization.ADDITION_ID_HABBICON_BUBBLE, c, f, this));
      }
      r = true;
    } else {
      if (habbicon != null) {
        stackedAdditions.clearHabbicon();
        if (stackedAdditions.isEmpty) {
          this.removeAddition(AvatarVisualization.ADDITION_ID_STACKED_ADDITIONS);
        }
        r = true;
      }
    }
    if (
      this.reconcileVariableFxStatuses(
        TypeCast.as({
          value: e.getObject(RoomObjectVariableEnum.VARIABLE_FX_STATUSES),
          classType: VariableFxStatusModelData,
        }),
      )
    ) {
      r = true;
    }
    let _ = AvatarVisualization.truncateToInt(e.getNumber(RoomObjectVariableEnum.AVATAR_HABBICON_SPIN_OFFSET));
    if (_ !== this._habbiconSpinOffset) {
      this._habbiconSpinOffset = _;
      r = true;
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
    return r;
  }
  updateFigure(figure) {
    return this._figure === figure ? false : ((this._figure = figure), this.resetImages(), true);
  }
  reconcileVariableFxStatuses(variableFxStatusModelData) {
    let t =
      variableFxStatusModelData != null &&
      variableFxStatusModelData.statusesByConfig.length > 0 &&
      this._roomData != null &&
      this._roomData.variableFxVisualizationManager != null;
    let stackedAdditions = this.getStackedAdditions(t);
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
  getStackedAdditions(e) {
    let t = TypeCast.as({
      value: this.getAddition(AvatarVisualization.ADDITION_ID_STACKED_ADDITIONS),
      classType: StackedAdditions,
    });
    if (t == null && e) {
      t = new StackedAdditions(AvatarVisualization.ADDITION_ID_STACKED_ADDITIONS, this);
      this.addAddition(t);
    }
    return t;
  }
  _r4850525e341099() {
    let stackedAdditions = this.getStackedAdditions(false);
    return stackedAdditions == null || !stackedAdditions.isEmpty
      ? false
      : (this.removeAddition(AvatarVisualization.ADDITION_ID_STACKED_ADDITIONS), (this._forceUpdate = true), true);
  }
  updateIsBlocked(isBlocked) {
    return this._isBlocked === isBlocked ? false : ((this._isBlocked = isBlocked), this.resetImages(), true);
  }
  resetImages() {
    this._rb857253d1e1830 = null;
    this._highlightedAvatarBitmap?.dispose();
    this._highlightedAvatarBitmap = null;
    for (let e of this._avatars.getValues()) e.dispose();
    for (let e of this._cachedAvatarEffects.getValues()) e.dispose();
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
  validateActions(e) {
    if (e < 48) {
      this._isBlinking = false;
    }
    this._postureOffset = this._posture === "sit" || this._posture === "lay" ? e / 2 : 0;
    this._layInside = this._posture === "lay" && Number.parseInt(this._postureParameter, 10) < 0;
    this._isLaying = this._posture === "lay";
  }
  getAvatarImage(e, t, r = false) {
    let a = r ? `figureBounds-${this._gender}-${e}` : `avatarImage${e}`;
    let s;
    if (t === 0) {
      s = this._avatars.getValue(a);
    } else {
      a += `-${t}`;
      s = this._cachedAvatarEffects.getValue(a);
      s?.forceActionUpdate();
    }
    return (
      s ??
      ((s =
        this._avatarVisualizationData?.getAvatar(this._figure, e, this._gender, this, this, this._isBlocked) ?? null),
      s == null
        ? null
        : (t === 0
            ? this._avatars.add(a, s)
            : (this._cachedAvatarEffects.length >= AvatarVisualization.MAX_EFFECT_CACHE &&
                this._cachedAvatarEffects.remove(this._cachedAvatarEffects.getKey(0) ?? "")?.dispose(),
              this._cachedAvatarEffects.add(a, s)),
          s))
    );
  }
  updateObject(roomObject, roomGeometry, r, a = false) {
    if (!a && this._objectUpdateId === roomObject.getUpdateID() && this._geometryUpdateId === roomGeometry.updateId)
      return false;
    let s = r;
    let o = ((((roomObject.getDirection()?.x ?? 0) - roomGeometry.direction.x) % 360) + 360) % 360;
    if (this._posture === "sit" && this._figureCanStandUp) {
      o -= (o % 90) - 45;
    }
    let d = this._posture === "float" ? o : this._headAngle - roomGeometry.direction.x;
    d = ((d % 360) + 360) % 360;
    if (
      (this._posture === "sit" && this._figureCanStandUp) ||
      this._posture === AvatarAction.POSTURE_SNOWWAR_DIE_BACK ||
      this._posture === AvatarAction.POSTURE_SNOWWAR_DIE_FRONT
    ) {
      d -= (d % 90) - 45;
    }
    if (o !== this._recded2f7a0176e || d !== this._r198fa39af81c34) {
      this._recded2f7a0176e = o;
      this._r198fa39af81c34 = d;
      this._rb857253d1e1830 = null;
    }
    if (this._habbiconSpinOffset !== 0) {
      o = AvatarVisualization.normalizeDirectionAngle(o + this._habbiconSpinOffset);
      d = AvatarVisualization.normalizeDirectionAngle(d + this._habbiconSpinOffset);
    }
    if (o !== this._bodyAngle || a) {
      s = true;
      this._bodyAngle = o;
      this._activeAvatarImage?.setDirectionAngle(AvatarSetType.FULL, AvatarVisualization._r3542f28895aac5(o));
    }
    if (d !== this._renderedHeadAngle || a) {
      s = true;
      this._renderedHeadAngle = d;
      if (this._renderedHeadAngle !== this._bodyAngle) {
        this._activeAvatarImage?.setDirectionAngle(AvatarSetType.HEAD, AvatarVisualization._r3542f28895aac5(d));
      }
    }
    this._objectUpdateId = roomObject.getUpdateID();
    this._geometryUpdateId = roomGeometry.updateId;
    return s;
  }
  updateShadow(e) {
    let sprite = this.getSprite(AvatarVisualization.SPRITE_INDEX_SHADOW);
    if (sprite == null || this._activeAvatarImage == null) return;
    sprite.skipMouseHandling = this._wiredClickThrough;
    let r =
      this._posture === AvatarAction.POSTURE_WALK ||
      this._posture === AvatarAction.POSTURE_STAND ||
      (this._posture === AvatarAction.POSTURE_SIT && this._figureCanStandUp);
    if (
      this._effectType === AvatarVisualization.SNOWBOARDING_EFFECT ||
      this._effectType === AvatarVisualization.FREEZE_EFFECT
    ) {
      r = false;
    }
    if (!r) {
      sprite.visible = false;
      return;
    }
    sprite.visible = true;
    if (e < 48) {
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
  updateActions(e) {
    e.initActionAppends();
    e.appendAction(AvatarAction.POSTURE, this._posture, this._postureParameter);
    if (this._gesture > 0) {
      e.appendAction(AvatarAction.GESTURE, AvatarAction.getGesture(this._gesture));
    }
    if (this._danceStyle > 0) {
      e.appendAction(AvatarAction.DANCE, this._danceStyle);
    }
    if (this._signType > -1) {
      e.appendAction(AvatarAction.SIGN, this._signType);
    }
    if (this._carryObject > 0) {
      e.appendAction(AvatarAction.CARRY_OBJECT, this._carryObject);
    }
    if (this._useObject > 0) {
      e.appendAction(AvatarAction.USE_OBJECT, this._useObject);
    }
    if (this._isTalking) {
      e.appendAction(AvatarAction.TALK);
    }
    if (this._isSleeping || this._isBlinking) {
      e.appendAction(AvatarAction.SLEEP);
    }
    if (this._expressionType > 0) {
      let expression = AvatarAction.getExpression(this._expressionType);
      if (expression.length > 0) {
        if (expression === AvatarAction.EXPRESSION_JUMP) {
          e.appendAction(AvatarAction.EXPRESSION_JUMP, 2);
        } else {
          if (expression === AvatarAction.EXPRESSION_67) {
            e.appendAction(AvatarAction.DANCE, "sixseven");
          } else {
            e.appendAction(expression);
          }
        }
      }
    }
    if (this._effectType > 0) {
      e.appendAction(AvatarAction.EFFECT, this._effectType);
    }
    e.endActionAppends();
    this._avatarVisualizationIsAnimating = e.isAnimating();
    let t = 0;
    for (let r of this._activeAvatarImage?.getSprites() ?? [])
      if (r.id !== AvatarVisualization.AVATAR_SPRITE_TAG) {
        t++;
      }
    this._extraSpritesStartIndex = AvatarVisualization.INITIAL_RESERVED_SPRITES + t;
    if (this._extraSpritesStartIndex !== this.spriteCount) {
      this.createSprites(this._extraSpritesStartIndex);
    }
    for (let r of this._additions?.getValues() ?? []) this.addSprite();
  }
  updateAvatarSprite(e) {
    let sprite = this.getSprite(AvatarVisualization.SPRITE_INDEX_AVATAR);
    if (sprite == null || this._activeAvatarImage == null) return;
    let r = AvatarVisualization._r0a81b3452e032e(this._activeAvatarImage);
    // patch 009-camera-avatar-depth
    if (!sprite.libraryAssetName) {
      sprite.libraryAssetName = this.object.getAvatarLibraryAssetName();
    }
    // end patch 009-camera-avatar-depth
    let a = this._mouseHighlight > 0 || this._variableHolderHighlight;
    let imageWithCroppedTop = this._activeAvatarImage.getImageWithCroppedTop(AvatarSetType.FULL, a);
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
          for (let c of AvatarVisualization.VARIABLE_HOLDER_HIGHLIGHT_FILTERS)
            imageWithCroppedTop.applyFilter(imageWithCroppedTop, imageWithCroppedTop.rect, new FlashPoint(0, 0), c);
      } catch (error) {
        throw (a && imageWithCroppedTop.dispose(), error);
      }
      let highlightedAvatarBitmap = this._highlightedAvatarBitmap;
      this._highlightedAvatarBitmap = a ? imageWithCroppedTop : null;
      sprite.asset = imageWithCroppedTop;
      sprite.nativeTexture = null;
      highlightedAvatarBitmap?.dispose();
    }
    if (sprite.asset != null) {
      sprite.offsetX = AvatarVisualization.truncateToInt(-e / 2 + r[0] - (sprite.asset.width - e) / 2);
      sprite.offsetY = this._r39fa006fb0ced9(sprite.asset.height, e, r[1]);
      sprite.relativeDepth = this.getAvatarSpriteDepth(r[2]);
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
        ? AvatarVisualization.AVATAR_SPRITE_LAYING_DEPTH - 0.01 + r[2]
        : AvatarVisualization.AVATAR_SPRITE_DEFAULT_DEPTH - 0.01 + r[2];
    }
  }
  updateAvatarExtraSprites(e) {
    let activeAvatarImage = this._activeAvatarImage;
    if (activeAvatarImage == null) return;
    let direction = activeAvatarImage.getDirection();
    let a = AvatarVisualization.INITIAL_RESERVED_SPRITES;
    for (let s of activeAvatarImage.getSprites()) {
      if (s.id === AvatarVisualization.AVATAR_SPRITE_TAG) {
        let sprite = this.getSprite(AvatarVisualization.SPRITE_INDEX_AVATAR);
        if (sprite == null) continue;
        let layerData = activeAvatarImage.getLayerData(s);
        let k = s.getDirectionOffsetX(direction);
        let S = s.getDirectionOffsetY(direction);
        if (layerData != null) {
          k += layerData.dx;
          S += layerData.dy;
        }
        if (e < 48) {
          k /= 2;
          S /= 2;
        }
        if (!this._figureCanStandUp) {
          sprite.offsetX += k;
          sprite.offsetY += S;
        }
        continue;
      }
      let sprite = this.getSprite(a++);
      if (sprite == null) continue;
      sprite.alphaTolerance = AlphaTolerance.MATCH_NOTHING;
      sprite.visible = true;
      let d = s.getDirectionOffsetX(direction);
      let c = s.getDirectionOffsetY(direction);
      let directionOffsetZ = s.getDirectionOffsetZ(direction);
      let l = s.hasDirections ? direction : 0;
      let b = 0;
      let layerData = activeAvatarImage.getLayerData(s);
      if (layerData != null) {
        b = layerData.animationFrame;
        d += layerData.dx;
        c += layerData.dy;
        l += layerData.directionOffset;
      }
      if (e < 48) {
        d /= 2;
        c /= 2;
      }
      if (l < 0) {
        l += 8;
      } else {
        if (l > 7) {
          l -= 8;
        }
      }
      let u = `${activeAvatarImage.getScale()}_${s.member}_${l}_${b}`;
      let p = activeAvatarImage.getAsset(u);
      let m = false;
      if (p == null && activeAvatarImage.getScale() === AvatarScaleType.SMALL) {
        u = `${AvatarScaleType.LARGE}_${s.member}_${l}_${b}`;
        p = activeAvatarImage.getAsset(u);
        m = p != null;
      }
      if (p == null) {
        sprite.asset = null;
        sprite.nativeTexture = null;
        sprite.visible = false;
        continue;
      }
      let v = m ? p.offset.x / 2 : p.offset.x;
      let w = m ? p.offset.y / 2 : p.offset.y;
      let I = activeAvatarImage.getScale() === AvatarScaleType.SMALL ? 32 : 64;
      let C = m ? AvatarVisualization.getScaledTexture(p.nativeTexture, 0.5) : p.nativeTexture;
      if (C != null) {
        sprite.asset = null;
        sprite.nativeTexture = C;
        sprite.offsetX = -v - I / 2 + d;
        sprite.offsetY =
          -w + c + (s.hasStaticY ? (this._baseY * e) / (2 * AvatarVisualization.BASE_Y_SCALE) : this._postureOffset);
        sprite.relativeDepth = this._isLaying
          ? AvatarVisualization.AVATAR_SPRITE_LAYING_DEPTH - 0.001 * this.spriteCount * directionOffsetZ
          : AvatarVisualization.AVATAR_SPRITE_DEFAULT_DEPTH - 0.001 * this.spriteCount * directionOffsetZ;
        sprite.alpha = 255 * this._alphaMultiplier * this._wiredAlphaMultiplier;
        sprite.blendMode = s.ink === 33 ? BlendMode.ADD : BlendMode.NORMAL;
      }
    }
  }
  getAvatarSpriteDepth(e) {
    let t = this._isLaying
      ? this._layInside
        ? -0.5
        : AvatarVisualization.AVATAR_SPRITE_LAYING_DEPTH + e
      : AvatarVisualization.AVATAR_SPRITE_DEFAULT_DEPTH + e;
    if (this._isOwnAvatar) {
      t -= AvatarVisualization.AVATAR_OWN_DEPTH_ADJUST;
    }
    return t;
  }
  static getScaledTexture(e, t) {
    if (e == null) return null;
    if (t === 1) return e;
    let r = this._scaledTextureCache.get(e);
    if (r != null) return r;
    let sprite = new Sprite(e);
    sprite.scale.set(t, t);
    let s = this.renderToTexture(sprite, Math.max(1, Math.round(e.width * t)), Math.max(1, Math.round(e.height * t)));
    sprite.destroy();
    return s == null
      ? null
      : (this._scaledTextureCache.set(e, s),
        e.once("destroy", () => {
          this._scaledTextureCache.delete(e);
          s.destroy(true);
        }),
        s);
  }
  static renderToTexture(container, t, r) {
    let applicationRenderer = getApplicationRenderer();
    if (applicationRenderer?.render == null) return null;
    let s = RenderTexture.create({ width: Math.max(1, Math.round(t)), height: Math.max(1, Math.round(r)) });
    applicationRenderer.render({ container, target: s, clear: true });
    return s;
  }
  updateWiredHighlight(roomObjectModel) {
    let number = roomObjectModel.getNumber(RoomObjectVariableEnum.FURNITURE_WIRED_HIGHLIGHT_TYPE);
    let r = Number.isNaN(number) ? FurniHighlightType.OUTLINE : number | 0;
    let a = FurnitureHighlightFilterFactory.quantizeStrength(
      roomObjectModel.getNumber(RoomObjectVariableEnum.FURNITURE_WIRED_HIGHLIGHT_STRENGTH),
    );
    let number2 = roomObjectModel.getNumber(RoomObjectVariableEnum.FURNITURE_WIRED_HIGHLIGHT_COLOR);
    let o = Number.isNaN(number2) ? 16777215 : (number2 | 0) & 16777215;
    return r === this._wiredHighlightType && a === this._wiredHighlightStrength && o === this._wiredHighlightColor
      ? false
      : ((r !== this._wiredHighlightType || o !== this._wiredHighlightColor) && (this._wiredHighlightFilterCache = {}),
        (this._wiredHighlightType = r),
        (this._wiredHighlightStrength = a),
        (this._wiredHighlightColor = o),
        (this._wiredHighlightFilters = this.getCachedWiredHighlightFilters()),
        true);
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
  updateWiredHighlightSprites() {
    let e = FurnitureHighlightFilterFactory.usesCompositeSilhouette(this._wiredHighlightType);
    let t = [];
    for (let i = 0; i < this._extraSpritesStartIndex; i++) {
      if (i === AvatarVisualization.SPRITE_INDEX_SHADOW) continue;
      let sprite = this.getSprite(i);
      if (sprite != null) {
        sprite.filters = e || sprite.blendMode === BlendMode.ADD ? null : this._wiredHighlightFilters;
        if (
          sprite.visible &&
          (sprite.asset != null || sprite.nativeTexture != null) &&
          sprite.alpha > 0 &&
          sprite.blendMode !== BlendMode.ADD
        ) {
          t.push(sprite);
        }
      }
    }
    if (!e) {
      this._highlightComposite.clear(true);
      return;
    }
    let sprite = this.getSprite(AvatarVisualization.SPRITE_INDEX_AVATAR);
    this._highlightComposite.update(
      t,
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
  getAdditionalSprite(e) {
    return (e | 0) === 0 && this._highlightComposite != null ? this._highlightComposite.sprite : null;
  }
};
