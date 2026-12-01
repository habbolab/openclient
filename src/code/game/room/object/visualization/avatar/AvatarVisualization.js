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
  _avatarImage = null;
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
  get posture() {
    return this._posture;
  }
  get habbiconFacingDirection() {
    return this._avatarImage == null
      ? 0
      : AvatarVisualization.resolveHabbiconFacingDirection(this._avatarImage.getDirection());
  }
  set roomData(e) {
    this._roomData = e;
  }
  get roomData() {
    return this._roomData;
  }
  static resolveHabbiconFacingDirection(e) {
    e = (((e | 0) % 8) + 8) % 8;
    return e <= 2 ? 1 : e >= 4 && e <= 6 ? -1 : 0;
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
    super.dispose();
    this._disposed = true;
  }
  initialize(e) {
    this._avatarVisualizationData = e;
    this.createSprites(AvatarVisualization.INITIAL_RESERVED_SPRITES);
    return true;
  }
  getSpriteList() {
    let e = this._avatarImage;
    if (e == null) return null;
    let r = this.getSprite(AvatarVisualization.SPRITE_INDEX_SHADOW);
    let t = null;
    if (r != null) {
      t = new RoomObjectSpriteData();
      t.alpha = r.alpha;
      t.x = r.offsetX;
      t.y = r.offsetY;
      t.name = r.assetName.length > 0 ? r.assetName : r.libraryAssetName;
      t.width = r.width;
      t.height = r.height;
      t.z = r.relativeDepth - this.getSprite(AvatarVisualization.SPRITE_INDEX_AVATAR).relativeDepth;
    }
    let i = e.getServerRenderData();
    let o = e.getSprites();
    let l = e.getDirection();
    let c = 0;
    if (!this._figureCanStandUp)
      for (let f of o)
        if (f.id === AvatarVisualization.AVATAR_SPRITE_TAG) {
          c += f.getDirectionOffsetY(l) + (e.getLayerData(f)?.dy ?? 0);
        }
    if (t != null) {
      t.y -= c;
    }
    for (let f of o) {
      let d = new RoomObjectSpriteData();
      let b = e.getLayerData(f);
      let _ = 0;
      let u = f.getDirectionOffsetX(l);
      let p = f.getDirectionOffsetY(l);
      let m = f.getDirectionOffsetZ(l);
      let v = 0;
      if (f.hasDirections) {
        v = l;
      }
      if (b != null) {
        _ = b.animationFrame;
        u += b.dx;
        p += b.dy;
        v += b.directionOffset;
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
      let I = `${e.getScale()}_${f.member}_${v}_${_}`;
      let C = e.getAsset(I);
      if (C == null) continue;
      d.x = -C.offset.x - w / 2 + u;
      d.y = -C.offset.y + p - c;
      if (f.hasStaticY) {
        d.y += (this._baseY * w) / (2 * AvatarVisualization.BASE_Y_SCALE);
      }
      if (f.ink === 33) {
        d.blendMode = BlendMode.ADD;
      }
      d.name = I;
      d.z = this._isLaying
        ? AvatarVisualization.AVATAR_SPRITE_LAYING_DEPTH - 0.001 * this.spriteCount * m
        : -(0.001 * this.spriteCount * m);
      d.z += 37e-12;
      let E = C.rectangle;
      if (E == null) {
        d.width = 60;
        d.height = 60;
      } else {
        d.width = E.width;
        d.height = E.height;
      }
      i.push(d);
    }
    let s = e.avatarSpriteData;
    if (s != null && s.paletteIsGrayscale) {
      let o = String(s.reds[0] ?? "");
      for (let d of i)
        if (!d.name.startsWith("h_std_fx") && !d.name.startsWith("h_std_sd")) {
          d.color = o;
        }
    }
    if (t != null) {
      i.push(t);
    }
    return i;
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
  addAddition(e) {
    if (this._additions == null) {
      this._additions = new HabboMap();
    }
    if (this._additions.hasKey(e.id)) throw new Error(`Avatar addition with index ${e.id} already exists!`);
    this._additions.add(e.id, e);
    return e;
  }
  getAddition(e) {
    return this._additions?.getValue(e) ?? null;
  }
  removeAddition(e) {
    let r = this.getAddition(e);
    if (!(r == null || this._additions == null)) {
      this._additions.remove(e);
      r.dispose();
    }
  }
  update(e, r, t, i) {
    let s = this.object;
    let o = s?.getModel();
    if (s == null || o == null || this._avatarVisualizationData == null) return;
    if (--this._actionCacheCleanupCountdown <= 0 && this._avatarImage != null) {
      this._avatarImage.disposeInactiveActionCache();
      this._actionCacheCleanupCountdown = 500;
    }
    let d = r >= this._lastAnimationUpdateTime + this._animationUpdateIntervalMs;
    if (d) {
      this._lastAnimationUpdateTime += this._animationUpdateIntervalMs;
      if (this._lastAnimationUpdateTime + this._animationUpdateIntervalMs < r) {
        this._lastAnimationUpdateTime = r - this._animationUpdateIntervalMs;
      }
    }
    let c = e.scale;
    let f = false;
    let l = false;
    let b = false;
    let _ = this._effectType;
    let u = this._alphaMultiplier;
    let p = this._wiredAlphaMultiplier;
    let m = false;
    let v = false;
    let w = this.updateModel(o, c, t);
    let I = this.updateWiredHighlight(o);
    if (this._forceUpdate) {
      this.resetImages();
      this._forceUpdate = false;
    }
    if (w || c !== this._visualizationScale || this._avatarImage == null) {
      if (c !== this._visualizationScale) {
        l = true;
        this.validateActions(c);
      }
      if (_ !== this._effectType) {
        m = true;
      }
      if (u !== this._alphaMultiplier || p !== this._wiredAlphaMultiplier) {
        v = true;
      }
      if (l || this._avatarImage == null || m || v) {
        this._avatarImage = this.getAvatarImage(c, this._effectType);
        if (this._avatarImage == null) return;
        f = true;
      }
      if (this._avatarImage == null) return;
      if (m && this._avatarImage.animationHasResetOnToggle) {
        this._avatarImage.resetAnimationFrameCounter();
      }
      this.updateShadow(c);
      b = this.updateObject(s, e, t, true);
      this.updateActions(this._avatarImage);
      if (this._additions != null) {
        let R = this._extraSpritesStartIndex;
        for (let k of this._additions.getValues()) {
          let S = this.getSprite(R++);
          k.update(S, c);
          S.skipMouseHandling = this._wiredClickThrough;
        }
      }
      this._visualizationScale = c;
    } else b = this.updateObject(s, e, t);
    if (d && this._additions != null) {
      let R = this._extraSpritesStartIndex;
      for (let k of this._additions.getValues())
        if (k.animate(this.getSprite(R++))) {
          this.increaseUpdateId();
        }
      if (this.removeEmptyStackedAdditions()) {
        this.increaseUpdateId();
      }
    }
    let C = b || w || l;
    let W = (this._avatarVisualizationIsAnimating || this._forcedAnimFrames > 0) && t && d;
    if (C) {
      this._forcedAnimFrames = AvatarVisualization.ANIMATION_FRAME_UPDATE_INTERVAL;
    }
    if (!C && !W) {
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
      this._avatarImage?.updateAnimationByFrames(1);
      this._updatesUntilFrameUpdate = AvatarVisualization.ANIMATION_FRAME_UPDATE_INTERVAL;
    } else {
      if (I) {
        this.updateWiredHighlightSprites();
      }
      return;
    }
    this.updateAvatarSprite(c);
    this.updateAvatarExtraSprites(c);
    this.updateWiredHighlightSprites();
  }
  updateModel(e, r, t) {
    let i = this._roomData?.variableFxVisualizationManager?.updateId ?? -1;
    if (e.getUpdateID() === this._modelUpdateId && i === this._variableFxManagerUpdateId) return false;
    let s = false;
    let o = AvatarVisualization.truncateToInt;
    let d = __name((k, S, z) => (k === z ? false : (S(k), true)), "setIfChanged");
    if (
      d(
        e.getNumber(RoomObjectVariableEnum.AVATAR_TALK) > 0 && t,
        (k) => {
          this._isTalking = k;
        },
        this._isTalking,
      )
    ) {
      s = true;
    }
    let c = o(e.getNumber(RoomObjectVariableEnum.AVATAR_EXPRESSION));
    if (c !== this._expressionType) {
      this._expressionType = c;
      s = true;
    }
    if (
      d(
        e.getNumber(RoomObjectVariableEnum.AVATAR_SLEEP) > 0,
        (k) => {
          this._isSleeping = k;
        },
        this._isSleeping,
      )
    ) {
      s = true;
    }
    if (
      d(
        e.getNumber(RoomObjectVariableEnum.AVATAR_BLINK) > 0 && t,
        (k) => {
          this._isBlinking = k;
        },
        this._isBlinking,
      )
    ) {
      s = true;
    }
    let f = o(e.getNumber(RoomObjectVariableEnum.AVATAR_GESTURE));
    if (f !== this._gesture) {
      this._gesture = f;
      s = true;
    }
    let l = e.getString(RoomObjectVariableEnum.AVATAR_POSTURE);
    if (l !== this._posture) {
      this._posture = l;
      s = true;
    }
    let b = e.getString(RoomObjectVariableEnum.AVATAR_POSTURE_PARAMETER);
    if (b !== this._postureParameter) {
      this._postureParameter = b;
      s = true;
    }
    if (
      d(
        e.getNumber(RoomObjectVariableEnum.AVATAR_CAN_STAND_UP) > 0,
        (k) => {
          this._figureCanStandUp = k;
        },
        this._figureCanStandUp,
      )
    ) {
      s = true;
    }
    let _ = o(e.getNumber(RoomObjectVariableEnum.AVATAR_VERTICAL_OFFSET) * AvatarVisualization.BASE_Y_SCALE);
    if (_ !== this._baseY) {
      this._baseY = _;
      s = true;
    }
    let u = o(e.getNumber(RoomObjectVariableEnum.AVATAR_DANCE));
    if (u !== this._danceStyle) {
      this._danceStyle = u;
      s = true;
    }
    let p = o(e.getNumber(RoomObjectVariableEnum.AVATAR_EFFECT));
    if (p !== this._effectType) {
      this._effectType = p;
      s = true;
    }
    let m = o(e.getNumber(RoomObjectVariableEnum.AVATAR_CARRY_OBJECT));
    if (m !== this._carryObject) {
      this._carryObject = m;
      s = true;
    }
    this._useObject =
      this._carryObject > 0 && e.getNumber(RoomObjectVariableEnum.AVATAR_USE_OBJECT) > 0 ? this._carryObject : 0;
    let v = o(e.getNumber(RoomObjectVariableEnum.HEAD_DIRECTION));
    if (v !== this._headAngle) {
      this._headAngle = v;
      s = true;
    }
    let w = e.getNumber(RoomObjectVariableEnum.FURNITURE_WIRED_TRANSPARENCY);
    let I = Number.isNaN(w) ? 1 : 1 - Math.max(0, Math.min(100, w)) / 100;
    let C = e.getNumber(RoomObjectVariableEnum.FURNITURE_WIRED_CLICK_THROUGH) > 0;
    if (I !== this._wiredAlphaMultiplier || C !== this._wiredClickThrough) {
      this._wiredAlphaMultiplier = I;
      this._wiredClickThrough = C;
      s = true;
    }
    let W = e.getNumber(RoomObjectVariableEnum.AVATAR_ALPHA_MULTIPLIER);
    if (Number.isNaN(W)) {
      W = 1;
    }
    if (W !== this._alphaMultiplier) {
      this._alphaMultiplier = W;
      s = true;
    }
    s = this.updateAdditions(e, r) || s;
    this.validateActions(r);
    let R = e.getString(RoomObjectVariableEnum.AVATAR_GENDER);
    if (R !== this._gender) {
      this._gender = R;
      s = true;
    }
    if (this.updateFigure(e.getString(RoomObjectVariableEnum.AVATAR_FIGURE))) {
      s = true;
    }
    if (e.hasNumber(RoomObjectVariableEnum.AVATAR_SIGN)) {
      let k = o(e.getNumber(RoomObjectVariableEnum.AVATAR_SIGN));
      if (k !== this._signType) {
        this._signType = k;
        s = true;
      }
    }
    if (
      e.hasNumber(RoomObjectVariableEnum.AVATAR_BLOCKED) &&
      this.updateIsBlocked(e.getNumber(RoomObjectVariableEnum.AVATAR_BLOCKED) > 0)
    ) {
      s = true;
    }
    if (
      d(
        e.getNumber(RoomObjectVariableEnum.AVATAR_HIGHLIGHT_ENABLE) > 0,
        (k) => {
          this._mouseHighlightEnabled = k;
        },
        this._mouseHighlightEnabled,
      )
    ) {
      s = true;
    }
    if (this._mouseHighlightEnabled) {
      let k = o(e.getNumber(RoomObjectVariableEnum.AVATAR_MOUSE_HIGHLIGHT));
      if (k !== this._mouseHighlight) {
        this._mouseHighlight = k;
        s = true;
      }
    }
    if (
      d(
        e.getNumber(RoomObjectVariableEnum.AVATAR_WIRED_VARIABLE_HOLDER_HIGHLIGHT) > 0,
        (k) => {
          this._variableHolderHighlight = k;
        },
        this._variableHolderHighlight,
      )
    ) {
      s = true;
    }
    if (
      d(
        e.getNumber(RoomObjectVariableEnum.AVATAR_OWN_USER) > 0,
        (k) => {
          this._isOwnAvatar = k;
        },
        this._isOwnAvatar,
      )
    ) {
      s = true;
    }
    this._modelUpdateId = e.getUpdateID();
    this._variableFxManagerUpdateId = i;
    return s;
  }
  updateAdditions(e, r) {
    let t = false;
    let i = this.getAddition(AvatarVisualization.ADDITION_ID_IDLE);
    if (this._isSleeping) {
      if (i == null) {
        this.addAddition(new FloatingIdleZ(AvatarVisualization.ADDITION_ID_IDLE, this));
      }
      t = true;
    } else {
      if (i != null) {
        this.removeAddition(AvatarVisualization.ADDITION_ID_IDLE);
      }
    }
    if (e.getNumber(RoomObjectVariableEnum.AVATAR_IS_MUTED) > 0) {
      if (this.getAddition(AvatarVisualization.ADDITION_ID_MUTED_BUBBLE) == null) {
        this.addAddition(new MutedBubble(AvatarVisualization.ADDITION_ID_MUTED_BUBBLE, this));
      }
      this.removeAddition(AvatarVisualization.ADDITION_ID_TYPING);
      t = true;
    } else {
      if (this.getAddition(AvatarVisualization.ADDITION_ID_MUTED_BUBBLE) != null) {
        this.removeAddition(AvatarVisualization.ADDITION_ID_MUTED_BUBBLE);
        t = true;
      }
      if (e.getNumber(RoomObjectVariableEnum.AVATAR_IS_TYPING) > 0) {
        if (this.getAddition(AvatarVisualization.ADDITION_ID_TYPING) == null) {
          this.addAddition(new TypingBubble(AvatarVisualization.ADDITION_ID_TYPING, this));
        }
        t = true;
      } else {
        if (this.getAddition(AvatarVisualization.ADDITION_ID_TYPING) != null) {
          this.removeAddition(AvatarVisualization.ADDITION_ID_TYPING);
        }
      }
    }
    let o = AvatarVisualization.truncateToInt(e.getNumber(RoomObjectVariableEnum.AVATAR_GUIDE_STATUS));
    if (o !== AvatarGuideStatus.NONE) {
      this.removeAddition(AvatarVisualization.ADDITION_ID_GUIDE_STATUS_BUBBLE);
      this.addAddition(new GuideStatusBubble(AvatarVisualization.ADDITION_ID_GUIDE_STATUS_BUBBLE, this, o));
      t = true;
    } else {
      if (this.getAddition(AvatarVisualization.ADDITION_ID_GUIDE_STATUS_BUBBLE) != null) {
        this.removeAddition(AvatarVisualization.ADDITION_ID_GUIDE_STATUS_BUBBLE);
        t = true;
      }
    }
    if (e.getNumber(RoomObjectVariableEnum.AVATAR_IS_PLAYING_GAME) > 0) {
      if (this.getAddition(AvatarVisualization.ADDITION_ID_GAME_CLICK_TARGET) == null) {
        this.addAddition(new GameClickTarget(AvatarVisualization.ADDITION_ID_GAME_CLICK_TARGET));
      }
      t = true;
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
      t = true;
    } else {
      if (this.getAddition(AvatarVisualization.ADDITION_ID_NUMBER_BUBBLE) != null) {
        this.removeAddition(AvatarVisualization.ADDITION_ID_NUMBER_BUBBLE);
      }
    }
    let c = AvatarVisualization.truncateToInt(e.getNumber(RoomObjectVariableEnum.AVATAR_HABBICON));
    let f = AvatarVisualization.truncateToInt(e.getNumber(RoomObjectVariableEnum.AVATAR_HABBICON_TRIGGER_SEQUENCE));
    let l = this.getStackedAdditions(c > 0);
    let b = l?.habbicon ?? null;
    if (c > 0) {
      if (b == null || b.habbiconId !== c || b.triggerSequence !== f) {
        l.setHabbicon(new HabbiconBubble(AvatarVisualization.ADDITION_ID_HABBICON_BUBBLE, c, f, this));
      }
      t = true;
    } else {
      if (b != null) {
        l.clearHabbicon();
        if (l.isEmpty) {
          this.removeAddition(AvatarVisualization.ADDITION_ID_STACKED_ADDITIONS);
        }
        t = true;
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
      t = true;
    }
    let _ = AvatarVisualization.truncateToInt(e.getNumber(RoomObjectVariableEnum.AVATAR_HABBICON_SPIN_OFFSET));
    if (_ !== this._habbiconSpinOffset) {
      this._habbiconSpinOffset = _;
      t = true;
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
    return t;
  }
  updateFigure(e) {
    return this._figure === e ? false : ((this._figure = e), this.resetImages(), true);
  }
  reconcileVariableFxStatuses(e) {
    let r =
      e != null &&
      e.statusesByConfig.length > 0 &&
      this._roomData != null &&
      this._roomData.variableFxVisualizationManager != null;
    let t = this.getStackedAdditions(r);
    return t == null
      ? false
      : this._variableFxStackController.reconcile(
          e,
          this._roomData?.variableFxVisualizationManager ?? null,
          this._roomData?.variableFxAssetProvider ?? null,
          this._roomData?.variableFxRendererRegistry ?? null,
          t.stack,
          StackedAdditions.LAYER_VARIABLE_FX,
          getTimer(),
        );
  }
  getStackedAdditions(e) {
    let r = TypeCast.as({
      value: this.getAddition(AvatarVisualization.ADDITION_ID_STACKED_ADDITIONS),
      classType: StackedAdditions,
    });
    if (r == null && e) {
      r = new StackedAdditions(AvatarVisualization.ADDITION_ID_STACKED_ADDITIONS, this);
      this.addAddition(r);
    }
    return r;
  }
  removeEmptyStackedAdditions() {
    let e = this.getStackedAdditions(false);
    return e == null || !e.isEmpty
      ? false
      : (this.removeAddition(AvatarVisualization.ADDITION_ID_STACKED_ADDITIONS), (this._forceUpdate = true), true);
  }
  updateIsBlocked(e) {
    return this._isBlocked === e ? false : ((this._isBlocked = e), this.resetImages(), true);
  }
  resetImages() {
    this._highlightedAvatarBitmap?.dispose();
    this._highlightedAvatarBitmap = null;
    for (let e of this._avatars.getValues()) e.dispose();
    for (let e of this._cachedAvatarEffects.getValues()) e.dispose();
    this._avatars.reset();
    this._cachedAvatarEffects.reset();
    this._avatarImage = null;
    for (let e = 0; e < this.spriteCount; e++) {
      let r = this.getSprite(e);
      if (r != null) {
        r.asset = null;
        r.nativeTexture = null;
        r.filters = null;
        r.visible = false;
        r.alpha = 255;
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
  getAvatarImage(e, r) {
    let t = `avatarImage${e}`;
    let i;
    if (r === 0) {
      i = this._avatars.getValue(t);
    } else {
      t += `-${r}`;
      i = this._cachedAvatarEffects.getValue(t);
      i?.forceActionUpdate();
    }
    return (
      i ??
      ((i =
        this._avatarVisualizationData?.getAvatar(this._figure, e, this._gender, this, this, this._isBlocked) ?? null),
      i == null
        ? null
        : (r === 0
            ? this._avatars.add(t, i)
            : (this._cachedAvatarEffects.length >= AvatarVisualization.MAX_EFFECT_CACHE &&
                this._cachedAvatarEffects.remove(this._cachedAvatarEffects.getKey(0) ?? "")?.dispose(),
              this._cachedAvatarEffects.add(t, i)),
          i))
    );
  }
  updateObject(e, r, t, i = false) {
    if (!i && this._objectUpdateId === e.getUpdateID() && this._geometryUpdateId === r.updateId) return false;
    let s = t;
    let o = ((((e.getDirection()?.x ?? 0) - r.direction.x) % 360) + 360) % 360;
    if (this._posture === "sit" && this._figureCanStandUp) {
      o -= (o % 90) - 45;
    }
    let d = this._posture === "float" ? o : this._headAngle - r.direction.x;
    d = ((d % 360) + 360) % 360;
    if (
      (this._posture === "sit" && this._figureCanStandUp) ||
      this._posture === AvatarAction.POSTURE_SNOWWAR_DIE_BACK ||
      this._posture === AvatarAction.POSTURE_SNOWWAR_DIE_FRONT
    ) {
      d -= (d % 90) - 45;
    }
    if (this._habbiconSpinOffset !== 0) {
      o = AvatarVisualization.normalizeDirectionAngle(o + this._habbiconSpinOffset);
      d = AvatarVisualization.normalizeDirectionAngle(d + this._habbiconSpinOffset);
    }
    if (o !== this._bodyAngle || i) {
      s = true;
      this._bodyAngle = o;
      o = (o - 135 + 22.5 + 360) % 360;
      this._avatarImage?.setDirectionAngle(AvatarSetType.FULL, o);
    }
    if (d !== this._renderedHeadAngle || i) {
      s = true;
      this._renderedHeadAngle = d;
      if (this._renderedHeadAngle !== this._bodyAngle) {
        d = (d - 135 + 22.5 + 360) % 360;
        this._avatarImage?.setDirectionAngle(AvatarSetType.HEAD, d);
      }
    }
    this._objectUpdateId = e.getUpdateID();
    this._geometryUpdateId = r.updateId;
    return s;
  }
  updateShadow(e) {
    let r = this.getSprite(AvatarVisualization.SPRITE_INDEX_SHADOW);
    if (r == null || this._avatarImage == null) return;
    r.skipMouseHandling = this._wiredClickThrough;
    let t =
      this._posture === AvatarAction.POSTURE_WALK ||
      this._posture === AvatarAction.POSTURE_STAND ||
      (this._posture === AvatarAction.POSTURE_SIT && this._figureCanStandUp);
    if (
      this._effectType === AvatarVisualization.SNOWBOARDING_EFFECT ||
      this._effectType === AvatarVisualization.FREEZE_EFFECT
    ) {
      t = false;
    }
    if (!t) {
      r.visible = false;
      return;
    }
    r.visible = true;
    if (e < 48) {
      r.libraryAssetName = "sh_std_sd_1_0_0";
      this._shadowAsset = this._avatarImage.getAsset(r.libraryAssetName);
      r.offsetX = -8;
      r.offsetY = this._figureCanStandUp ? 6 : -3;
    } else {
      r.libraryAssetName = "h_std_sd_1_0_0";
      this._shadowAsset = this._avatarImage.getAsset(r.libraryAssetName);
      r.offsetX = -17;
      r.offsetY = this._figureCanStandUp ? 10 : -7;
    }
    let i = this._shadowAsset?.nativeTexture ?? null;
    if (i == null) {
      r.visible = false;
      return;
    }
    r.asset = null;
    r.nativeTexture = i;
    r.alpha = 50 * this._alphaMultiplier * this._wiredAlphaMultiplier;
    r.relativeDepth = 1;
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
      let t = AvatarAction.getExpression(this._expressionType);
      if (t.length > 0) {
        if (t === AvatarAction.EXPRESSION_JUMP) {
          e.appendAction(AvatarAction.EXPRESSION_JUMP, 2);
        } else {
          if (t === AvatarAction.EXPRESSION_67) {
            e.appendAction(AvatarAction.DANCE, "sixseven");
          } else {
            e.appendAction(t);
          }
        }
      }
    }
    if (this._effectType > 0) {
      e.appendAction(AvatarAction.EFFECT, this._effectType);
    }
    e.endActionAppends();
    this._avatarVisualizationIsAnimating = e.isAnimating();
    let r = 0;
    for (let t of this._avatarImage?.getSprites() ?? [])
      if (t.id !== AvatarVisualization.AVATAR_SPRITE_TAG) {
        r++;
      }
    this._extraSpritesStartIndex = AvatarVisualization.INITIAL_RESERVED_SPRITES + r;
    if (this._extraSpritesStartIndex !== this.spriteCount) {
      this.createSprites(this._extraSpritesStartIndex);
    }
    for (let t of this._additions?.getValues() ?? []) this.addSprite();
  }
  updateAvatarSprite(e) {
    let r = this.getSprite(AvatarVisualization.SPRITE_INDEX_AVATAR);
    let t = this._avatarImage?.getCanvasOffsets() ?? AvatarVisualization.DEFAULT_CANVAS_OFFSETS;
    if (r == null || this._avatarImage == null) return;
    // patch 009-camera-avatar-depth
    if (!r.libraryAssetName) {
      r.libraryAssetName = this.object.getAvatarLibraryAssetName();
    }
    // end patch 009-camera-avatar-depth
    let i = this._mouseHighlight > 0 || this._variableHolderHighlight;
    let s = this._avatarImage.getImageWithCroppedTop(AvatarSetType.FULL, i);
    if (s != null) {
      try {
        if (this._mouseHighlight > 0) s.applyFilter(s, s.rect, new FlashPoint(0, 0), new GlowFilter(16777215, 1, 6, 6));
        else if (this._variableHolderHighlight)
          for (let c of AvatarVisualization.VARIABLE_HOLDER_HIGHLIGHT_FILTERS)
            s.applyFilter(s, s.rect, new FlashPoint(0, 0), c);
      } catch (c) {
        throw (i && s.dispose(), c);
      }
      let d = this._highlightedAvatarBitmap;
      this._highlightedAvatarBitmap = i ? s : null;
      r.asset = s;
      r.nativeTexture = null;
      d?.dispose();
    }
    if (r.asset != null) {
      r.offsetX = AvatarVisualization.truncateToInt(-e / 2 + t[0] - (r.asset.width - e) / 2);
      r.offsetY = AvatarVisualization.truncateToInt(-r.asset.height + e / 4 + t[1] + this._postureOffset);
      if (
        this._posture === AvatarAction.POSTURE_SNOWWAR_DIE_BACK ||
        this._posture === AvatarAction.POSTURE_SNOWWAR_DIE_FRONT
      ) {
        r.offsetY += AvatarVisualization.truncateToInt((20 * e) / 32);
      }
      r.relativeDepth = this.getAvatarSpriteDepth(t[2]);
      if (this._avatarImage.isPlaceholder()) {
        r.color = this._avatarImage.isBlocked() ? 6710886 : 16777215;
      } else {
        r.color = 16777215;
      }
      r.alpha =
        (this._avatarImage.isPlaceholder() || this._avatarImage.isBlocked() ? 150 : 255) *
        this._alphaMultiplier *
        this._wiredAlphaMultiplier;
      r.skipMouseHandling = this._wiredClickThrough;
      r.spriteType = this._isOwnAvatar ? RoomObjectSpriteType.AVATAR_OWN : RoomObjectSpriteType.AVATAR;
      r.tag = AvatarVisualization.AVATAR_SPRITE_TAG;
      r.alphaTolerance = AlphaTolerance.MATCH_OPAQUE_PIXELS;
      r.blendMode = BlendMode.NORMAL;
      r.filters = null;
      r.flipH = false;
      r.visible = true;
    } else {
      r.visible = false;
    }
    let o = this.getAddition(AvatarVisualization.ADDITION_ID_TYPING);
    if (o instanceof TypingBubble) {
      o.relativeDepth = this._isLaying
        ? AvatarVisualization.AVATAR_SPRITE_LAYING_DEPTH - 0.01 + t[2]
        : AvatarVisualization.AVATAR_SPRITE_DEFAULT_DEPTH - 0.01 + t[2];
    }
  }
  updateAvatarExtraSprites(e) {
    let r = this._avatarImage;
    if (r == null) return;
    let t = r.getDirection();
    let i = AvatarVisualization.INITIAL_RESERVED_SPRITES;
    for (let s of r.getSprites()) {
      if (s.id === AvatarVisualization.AVATAR_SPRITE_TAG) {
        let W = this.getSprite(AvatarVisualization.SPRITE_INDEX_AVATAR);
        if (W == null) continue;
        let R = r.getLayerData(s);
        let k = s.getDirectionOffsetX(t);
        let S = s.getDirectionOffsetY(t);
        if (R != null) {
          k += R.dx;
          S += R.dy;
        }
        if (e < 48) {
          k /= 2;
          S /= 2;
        }
        if (!this._figureCanStandUp) {
          W.offsetX += k;
          W.offsetY += S;
        }
        continue;
      }
      let o = this.getSprite(i++);
      if (o == null) continue;
      o.alphaTolerance = AlphaTolerance.MATCH_NOTHING;
      o.visible = true;
      let d = s.getDirectionOffsetX(t);
      let c = s.getDirectionOffsetY(t);
      let f = s.getDirectionOffsetZ(t);
      let l = s.hasDirections ? t : 0;
      let b = 0;
      let _ = r.getLayerData(s);
      if (_ != null) {
        b = _.animationFrame;
        d += _.dx;
        c += _.dy;
        l += _.directionOffset;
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
      let u = `${r.getScale()}_${s.member}_${l}_${b}`;
      let p = r.getAsset(u);
      let m = false;
      if (p == null && r.getScale() === AvatarScaleType.SMALL) {
        u = `${AvatarScaleType.LARGE}_${s.member}_${l}_${b}`;
        p = r.getAsset(u);
        m = p != null;
      }
      if (p == null) {
        o.asset = null;
        o.nativeTexture = null;
        o.visible = false;
        continue;
      }
      let v = m ? p.offset.x / 2 : p.offset.x;
      let w = m ? p.offset.y / 2 : p.offset.y;
      let I = r.getScale() === AvatarScaleType.SMALL ? 32 : 64;
      let C = m ? AvatarVisualization.getScaledTexture(p.nativeTexture, 0.5) : p.nativeTexture;
      if (C != null) {
        o.asset = null;
        o.nativeTexture = C;
        o.offsetX = -v - I / 2 + d;
        o.offsetY =
          -w + c + (s.hasStaticY ? (this._baseY * e) / (2 * AvatarVisualization.BASE_Y_SCALE) : this._postureOffset);
        o.relativeDepth = this._isLaying
          ? AvatarVisualization.AVATAR_SPRITE_LAYING_DEPTH - 0.001 * this.spriteCount * f
          : AvatarVisualization.AVATAR_SPRITE_DEFAULT_DEPTH - 0.001 * this.spriteCount * f;
        o.alpha = 255 * this._alphaMultiplier * this._wiredAlphaMultiplier;
        o.blendMode = s.ink === 33 ? BlendMode.ADD : BlendMode.NORMAL;
      }
    }
  }
  getAvatarSpriteDepth(e) {
    let r = this._isLaying
      ? this._layInside
        ? -0.5
        : AvatarVisualization.AVATAR_SPRITE_LAYING_DEPTH + e
      : AvatarVisualization.AVATAR_SPRITE_DEFAULT_DEPTH + e;
    if (this._isOwnAvatar) {
      r -= AvatarVisualization.AVATAR_OWN_DEPTH_ADJUST;
    }
    return r;
  }
  static getScaledTexture(e, r) {
    if (e == null) return null;
    if (r === 1) return e;
    let t = this._scaledTextureCache.get(e);
    if (t != null) return t;
    let i = new Sprite(e);
    i.scale.set(r, r);
    let s = this.renderToTexture(i, Math.max(1, Math.round(e.width * r)), Math.max(1, Math.round(e.height * r)));
    i.destroy();
    return s == null
      ? null
      : (this._scaledTextureCache.set(e, s),
        e.once("destroy", () => {
          this._scaledTextureCache.delete(e);
          s.destroy(true);
        }),
        s);
  }
  static renderToTexture(e, r, t) {
    let i = getApplicationRenderer();
    if (i?.render == null) return null;
    let s = RenderTexture.create({ width: Math.max(1, Math.round(r)), height: Math.max(1, Math.round(t)) });
    i.render({ container: e, target: s, clear: true });
    return s;
  }
  updateWiredHighlight(e) {
    let r = e.getNumber(RoomObjectVariableEnum.FURNITURE_WIRED_HIGHLIGHT_TYPE);
    let t = Number.isNaN(r) ? FurniHighlightType.OUTLINE : r | 0;
    let i = FurnitureHighlightFilterFactory.quantizeStrength(
      e.getNumber(RoomObjectVariableEnum.FURNITURE_WIRED_HIGHLIGHT_STRENGTH),
    );
    let s = e.getNumber(RoomObjectVariableEnum.FURNITURE_WIRED_HIGHLIGHT_COLOR);
    let o = Number.isNaN(s) ? 16777215 : (s | 0) & 16777215;
    return t === this._wiredHighlightType && i === this._wiredHighlightStrength && o === this._wiredHighlightColor
      ? false
      : ((t !== this._wiredHighlightType || o !== this._wiredHighlightColor) && (this._wiredHighlightFilterCache = {}),
        (this._wiredHighlightType = t),
        (this._wiredHighlightStrength = i),
        (this._wiredHighlightColor = o),
        (this._wiredHighlightFilters = this.getCachedWiredHighlightFilters()),
        true);
  }
  getCachedWiredHighlightFilters() {
    if (this._wiredHighlightStrength === 0) return null;
    let e = String(this._wiredHighlightStrength);
    let r = this._wiredHighlightFilterCache[e];
    if (r == null) {
      r = FurnitureHighlightFilterFactory.create(
        this._wiredHighlightType,
        this._wiredHighlightColor,
        this._wiredHighlightStrength,
      );
      this._wiredHighlightFilterCache[e] = r;
    }
    return r;
  }
  updateWiredHighlightSprites() {
    let e = FurnitureHighlightFilterFactory.usesCompositeSilhouette(this._wiredHighlightType);
    let r = [];
    for (let i = 0; i < this._extraSpritesStartIndex; i++) {
      if (i === AvatarVisualization.SPRITE_INDEX_SHADOW) continue;
      let s = this.getSprite(i);
      if (s != null) {
        s.filters = e || s.blendMode === BlendMode.ADD ? null : this._wiredHighlightFilters;
        if (s.visible && (s.asset != null || s.nativeTexture != null) && s.alpha > 0 && s.blendMode !== BlendMode.ADD) {
          r.push(s);
        }
      }
    }
    if (!e) {
      this._highlightComposite.clear(true);
      return;
    }
    let t = this.getSprite(AvatarVisualization.SPRITE_INDEX_AVATAR);
    this._highlightComposite.update(
      r,
      this._wiredHighlightFilters,
      t == null ? 0 : t.alpha,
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
