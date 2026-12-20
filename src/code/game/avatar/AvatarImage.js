var AvatarImage = class AvatarImage {
  static {
    __name(this, "AvatarImage");
  }
  static CHANNELS_EQUAL = "CHANNELS_EQUAL";
  static CHANNELS_UNIQUE = "CHANNELS_UNIQUE";
  static CHANNELS_RED = "CHANNELS_RED";
  static CHANNELS_GREEN = "CHANNELS_GREEN";
  static CHANNELS_BLUE = "CHANNELS_BLUE";
  static CHANNELS_SATURATED = "CHANNELS_SATURATED";
  static DEFAULT_DIR = 2;
  static DEFAULT_AVATAR_SET = AvatarSetType.FULL;
  static DEFAULT_POINT = new FlashPoint(0, 0);
  static MAX_IDLE_FRAMES = 8;
  static MAX_OTHER_FRAMES = 4;
  _avatarStructure;
  _scale;
  _mainDirection = 0;
  _headDirection = 0;
  _mainAction = null;
  _previewerDisposed = false;
  _canvasOffsets = [];
  _assets;
  _cache;
  _figure;
  _avatarSpriteData = null;
  _actions = [];
  _image = null;
  _reusableBitmap = null;
  _outputTexture = null;
  _defaultAction = null;
  _defaultLayActionDefinition = null;
  _frameCounter = 0;
  _requestedDirection = 0;
  _requestedHeadDirection = 0;
  _directionOffset = 0;
  _directionAnimationId = null;
  _directionAnimationStartFrame = 0;
  _directionAnimationActionName = null;
  _changes = true;
  _sprites = [];
  _isAnimating = false;
  _animationHasResetOnToggle = false;
  _actionsSorted = false;
  _sortedActions = [];
  _lastActionsStr = "";
  _currentActionsStr = "";
  _fullImageCache = new HabboMap();
  _fullImageTopCropYCache = new HabboMap();
  _renderTexture = null;
  _isCachedImage = false;
  _imageTopCropY = -1;
  _useFullImageCache = false;
  _effectIdInUse = -1;
  _effectAnimationId = null;
  _effectAnimationStartFrame = 0;
  _animationFrameCount = 0;
  _cachedBodyParts = [];
  _cachedBodyPartsDirection = -1;
  _cachedBodyPartsGeometryType = null;
  _cachedBodyPartsAvatarSet = null;
  _effectManager;
  _effectListener;
  constructor(avatarStructure, assets, figure, a, effectManager, effectListener) {
    this._effectManager = effectManager;
    this._avatarStructure = avatarStructure;
    this._assets = assets;
    this._scale = a ?? AvatarScaleType.LARGE;
    this._effectListener = effectListener;
    let d = false;
    if (this._scale === AvatarScaleType.LARGE_TO_SMALL) {
      d = true;
      this._scale = AvatarScaleType.SMALL;
    }
    if (figure == null) {
      figure = new AvatarFigureContainer("hr-893-45.hd-180-2.ch-210-66.lg-270-82.sh-300-91.wa-2007-.ri-1-");
    }
    this._figure = figure;
    this._cache = new AvatarImageCache(this._avatarStructure, this, this._assets, this._scale, d);
    this.setDirection(AvatarImage.DEFAULT_AVATAR_SET, AvatarImage.DEFAULT_DIR);
    this._actions = [];
    this._defaultAction = new ActiveActionData(AvatarAction.POSTURE_STAND);
    this._defaultAction.definition = this._avatarStructure.getDefaultActionDefinition();
    this._defaultLayActionDefinition = new ActiveActionData(AvatarAction.POSTURE_LAY);
    this._defaultLayActionDefinition.definition = this._avatarStructure.getDefaultLayActionDefinition();
    this.resetActions();
  }
  getServerRenderData() {
    this.getAvatarPartsForCamera(AvatarSetType.FULL);
    return this._cache?.getServerRenderData() ?? [];
  }
  dispose() {
    if (!this._previewerDisposed) {
      this._avatarStructure?.renderManager?.unregisterImage(this);
      this._avatarStructure = null;
      this._assets = null;
      this._mainAction = null;
      this._figure = null;
      this._avatarSpriteData = null;
      this._effectListener = null;
      this._effectManager = null;
      this._actions = [];
      if (!this._isCachedImage && this._image != null) {
        this._image.dispose();
      }
      this.disposeCroppedTopImage();
      this.disposeTextures();
      this._cache?.dispose();
      this._cache = null;
      for (let e of this._fullImageCache.getValues()) e?.dispose();
      this._fullImageCache.dispose();
      this._image = null;
      this._fullImageTopCropYCache.dispose();
      this._outputTexture = null;
      this._canvasOffsets = [];
      this._previewerDisposed = true;
    }
  }
  get disposed() {
    return this._previewerDisposed;
  }
  getFigure() {
    return this._figure;
  }
  getScale() {
    return this._scale;
  }
  getPartColor(e) {
    return this._avatarStructure == null || this._figure == null
      ? null
      : this._avatarStructure.getPartColor(this._figure, e);
  }
  setDirection(e, t) {
    t |= 0;
    if (this._avatarStructure?.isMainAvatarSet(e)) {
      this._requestedDirection = t;
    }
    if (e === AvatarSetType.HEAD || e === AvatarSetType.FULL) {
      this._requestedHeadDirection = t;
    }
    this.setDirectionWithOffset(e, t);
  }
  setDirectionWithOffset(e, t) {
    t = AvatarImage.normalizeDirection((t + this._directionOffset) | 0);
    if (this._avatarStructure?.isMainAvatarSet(e)) {
      this._mainDirection = t;
    }
    if (e === AvatarSetType.HEAD || e === AvatarSetType.FULL) {
      if (e === AvatarSetType.HEAD && this.isHeadTurnPreventedByAction()) {
        t = this._mainDirection;
      }
      this._headDirection = t;
    }
    this._cache?.setDirection(e, t);
    this.disposeRenderedImage();
  }
  setDirectionOffset(directionOffset) {
    directionOffset |= 0;
    if (this._directionOffset !== directionOffset) {
      this._directionOffset = directionOffset;
      this.setDirectionWithOffset(AvatarSetType.FULL, this._requestedDirection);
      if (this._requestedHeadDirection !== this._requestedDirection) {
        this.setDirectionWithOffset(AvatarSetType.HEAD, this._requestedHeadDirection);
      }
    }
  }
  static normalizeDirection(e) {
    let t = AvatarDirectionAngle.MAX_DIRECTION - AvatarDirectionAngle.MIN_DIRECTION + 1;
    return ((((e - AvatarDirectionAngle.MIN_DIRECTION) % t) + t) % t) + AvatarDirectionAngle.MIN_DIRECTION;
  }
  setDirectionAngle(e, t) {
    this.setDirection(e, Math.trunc(t / 45));
  }
  getSprites() {
    return this._sprites;
  }
  getCanvasOffsets() {
    return this._canvasOffsets;
  }
  getLayerData(spriteDataContainer) {
    if (this._avatarStructure == null || spriteDataContainer.animation == null) return null;
    let t = this._frameCounter;
    if (spriteDataContainer.animation.id === this._effectAnimationId) {
      t -= this._effectAnimationStartFrame;
    }
    return this._avatarStructure.getBodyPartData(spriteDataContainer.animation.id, t, spriteDataContainer.id);
  }
  updateAnimationByFrames(e = 1) {
    this._frameCounter = (this._frameCounter + (e | 0)) | 0;
    this.updateDirectionOffset();
    this.disposeRenderedImage();
  }
  resetAnimationFrameCounter() {
    this._frameCounter = 0;
    this._effectAnimationStartFrame = 0;
    if (this._directionAnimationId === this._effectAnimationId) {
      this._directionAnimationStartFrame = 0;
    }
    this.updateDirectionOffset();
    this.disposeRenderedImage();
  }
  updateDirectionOffset() {
    let e = 0;
    if (this._directionAnimationId != null) {
      let animation = this._avatarStructure?.getAnimation(this._directionAnimationId);
      if (animation != null) {
        e = animation.getDirectionOffset(
          (this._frameCounter - this._directionAnimationStartFrame) | 0,
          this._directionAnimationActionName,
        );
      }
    }
    this.setDirectionOffset(e);
  }
  getFullImageCacheKey() {
    if (!this._useFullImageCache) return null;
    if (this._sortedActions.length === 1 && this._mainDirection === this._headDirection) {
      let e = 0;
      if (this._currentActionsStr === "std" || this._currentActionsStr === "lay" || this._currentActionsStr === "sit") {
        e = this._frameCounter % AvatarImage.MAX_IDLE_FRAMES;
      } else {
        e = this._frameCounter % AvatarImage.MAX_OTHER_FRAMES;
      }
      return `${this._mainDirection}${this._currentActionsStr}${e}`;
    }
    if (this._sortedActions.length === 2)
      for (let e of this._sortedActions) {
        if (e.actionType === "fx" && ["33", "34", "35", "36"].includes(e.actionParameter))
          return `${this._mainDirection}${this._currentActionsStr}0`;
        if (e.actionType === "fx" && ["38", "39"].includes(e.actionParameter)) {
          let t = this._frameCounter % 11;
          return `${this._mainDirection}_${this._headDirection}${this._currentActionsStr}${t}`;
        }
      }
    return null;
  }
  getBodyParts(cachedBodyPartsAvatarSet, cachedBodyPartsGeometryType, cachedBodyPartsDirection) {
    if (
      cachedBodyPartsDirection !== this._cachedBodyPartsDirection ||
      cachedBodyPartsGeometryType !== this._cachedBodyPartsGeometryType ||
      cachedBodyPartsAvatarSet !== this._cachedBodyPartsAvatarSet
    ) {
      this._cachedBodyPartsDirection = cachedBodyPartsDirection;
      this._cachedBodyPartsGeometryType = cachedBodyPartsGeometryType;
      this._cachedBodyPartsAvatarSet = cachedBodyPartsAvatarSet;
      this._cachedBodyParts =
        this._avatarStructure?.getBodyParts(
          cachedBodyPartsAvatarSet,
          cachedBodyPartsGeometryType,
          cachedBodyPartsDirection,
        ) ?? [];
    }
    return this._cachedBodyParts;
  }
  getAvatarPartsForCamera(e) {
    if (
      this._mainAction == null ||
      this._avatarStructure?.getCanvas(this._scale, this._mainAction.definition?.geometryType ?? "") == null
    )
      return;
    let bodyParts = this.getBodyParts(e, this._mainAction.definition?.geometryType ?? "", this._mainDirection);
    for (let i = bodyParts.length - 1; i >= 0; i--)
      this._cache?.getImageContainer(bodyParts[i], this._frameCounter, true);
  }
  getImage(e, t, r = 1) {
    return this.getImageInternal(e, t, r, false);
  }
  getImageWithCroppedTop(e, t, r = 1) {
    return this.getImageInternal(e, t, r, true);
  }
  getImageInternal(e, t, r, a) {
    if (!this._changes && this._image != null)
      if (a) {
        if (this._imageTopCropY < 0) this._changes = true;
        else return this.getCroppedTopImage(t);
      } else return this._image;
    if (this._mainAction == null) return null;
    if (!this._actionsSorted) {
      this.endActionAppends();
    }
    let fullImageCacheKey = this.getFullImageCacheKey();
    if (fullImageCacheKey != null) {
      let fullImage = this.getFullImage(fullImageCacheKey);
      if (fullImage != null) {
        if (!this._isCachedImage) {
          this._image?.dispose();
        }
        this._changes = false;
        this._imageTopCropY = Math.max(0, this.getFullImageTopCropY(fullImageCacheKey));
        this._image = fullImage;
        this._isCachedImage = true;
        return a ? this.getCroppedTopImage(t) : t ? fullImage.clone() : this._image;
      }
    }
    let canvas = this._avatarStructure?.getCanvas(this._scale, this._mainAction.definition?.geometryType ?? "");
    if (canvas == null) return null;
    if (
      this._isCachedImage ||
      this._image == null ||
      this._image.width !== canvas.width ||
      this._image.height !== canvas.height
    ) {
      if (this._image != null && !this._isCachedImage) {
        this._image.dispose();
      }
      this._image = new BitmapData(canvas.width, canvas.height, true, 0, false);
      this._isCachedImage = false;
    }
    this._imageTopCropY = -1;
    let bodyParts = this.getBodyParts(e, this._mainAction.definition?.geometryType ?? "", this._mainDirection);
    let image = this._image;
    let f = true;
    let l = canvas.height;
    image.lock();
    try {
      image.fillRect(image.rect, 0);
      for (let i = bodyParts.length - 1; i >= 0; i--) {
        let _ = bodyParts[i];
        let imageContainer = this._cache?.getImageContainer(_, this._frameCounter) ?? null;
        if (imageContainer == null) continue;
        f = f && imageContainer.isCacheable;
        let image2 = imageContainer.image;
        let m = imageContainer.regPoint.add(canvas.offset).add(canvas.regPoint);
        if (image2 != null) {
          image.copyPixels(image2, image2.rect, m, null, null, true);
          l = Math.trunc(Math.min(l, m.y));
        }
      }
      if (this._avatarSpriteData != null && !this._avatarSpriteData.paletteIsGrayscale) {
        image.copyChannel(image, image.rect, AvatarImage.DEFAULT_POINT, 2, 8);
      }
    } finally {
      image.unlock();
    }
    this._imageTopCropY = l === canvas.height ? 0 : Math.max(0, Math.min(canvas.height - 1, l));
    if (this._avatarSpriteData?.paletteIsGrayscale) {
      let b = this.convertToGrayscale(image);
      image.dispose();
      this._image = b;
      this._image.paletteMap(
        this._image,
        this._image.rect,
        AvatarImage.DEFAULT_POINT,
        this._avatarSpriteData.reds,
        [],
        [],
      );
    }
    if (fullImageCacheKey != null && f) {
      this.cacheFullImage(fullImageCacheKey, this._image.clone(), this._imageTopCropY);
    }
    if (r !== 1) {
      this._image = BitmapHelper.resampleBitmapData(this._image, r);
      this._imageTopCropY = Math.max(
        0,
        Math.min(this._image.height - 1, Math.trunc(Math.round(this._imageTopCropY * r))),
      );
    }
    this._changes = false;
    return a ? this.getCroppedTopImage(t) : t ? this._image.clone() : this._image;
  }
  getCroppedTopImage(e) {
    if (this._image == null) return null;
    if (this._imageTopCropY <= 0) {
      this.disposeCroppedTopImage();
      return e ? this._image.clone() : this._image;
    }
    let t = Math.max(1, this._image.height - this._imageTopCropY);
    if (
      this._reusableBitmap == null ||
      this._reusableBitmap.width !== this._image.width ||
      this._reusableBitmap.height !== t
    ) {
      this.disposeCroppedTopImage();
      this._reusableBitmap = new BitmapData(this._image.width, t, true, 0);
    }
    let reusableBitmap = this._reusableBitmap;
    reusableBitmap.lock();
    try {
      reusableBitmap.fillRect(reusableBitmap.rect, 0);
      let flashRectangle = new FlashRectangle(0, this._imageTopCropY, this._image.width, t);
      reusableBitmap.copyPixels(this._image, flashRectangle, AvatarImage.DEFAULT_POINT, null, null, true);
    } finally {
      reusableBitmap.unlock();
    }
    return e ? reusableBitmap.clone() : reusableBitmap;
  }
  disposeCroppedTopImage() {
    if (this._reusableBitmap != null) {
      this._reusableBitmap.dispose();
      this._reusableBitmap = null;
    }
  }
  getImageTexture(e, t = 1) {
    if (t !== 1 || this._cache == null || this._mainAction == null) return this.getImage(e, false, t)?.texture ?? null;
    if (!this._actionsSorted) {
      this.endActionAppends();
    }
    let applicationRenderer = getApplicationRenderer();
    if (applicationRenderer?.name === "canvas" && this._avatarSpriteData?.paletteIsGrayscale)
      return this.getImage(e, false, t)?.texture ?? null;
    if (this._outputTexture != null) return this._outputTexture;
    let canvas = this._avatarStructure?.getCanvas(this._scale, this._mainAction.definition?.geometryType ?? "");
    if (canvas == null || applicationRenderer?.render == null) return null;
    if (
      this._renderTexture != null &&
      (Math.round(this._renderTexture.width) !== Math.round(canvas.width) ||
        Math.round(this._renderTexture.height) !== Math.round(canvas.height))
    ) {
      this.disposeTextures();
    }
    let bodyParts = this.getBodyParts(e, this._mainAction.definition?.geometryType ?? "", this._mainDirection);
    let container = new Container();
    let d = [];
    try {
      for (let i = bodyParts.length - 1; i >= 0; i--) {
        let l = bodyParts[i];
        let nativeImageContainer = this._cache.getNativeImageContainer(l, this._frameCounter);
        if (nativeImageContainer == null) continue;
        let nativeTexture = nativeImageContainer.nativeTexture;
        if (nativeTexture == null) return null;
        let u = nativeImageContainer.regPoint.add(canvas.offset).add(canvas.regPoint);
        let sprite = new Sprite(nativeTexture);
        sprite.position.set(u.x, u.y);
        let spriteTint = this.getSpriteTint();
        if (spriteTint != null) {
          sprite.tint = spriteTint;
        }
        let spriteAlphaMultiplier = this.getSpriteAlphaMultiplier();
        if (spriteAlphaMultiplier !== 1) {
          sprite.alpha = spriteAlphaMultiplier;
        }
        container.addChild(sprite);
        d.push({
          texture: nativeTexture,
          x: Math.round(u.x),
          y: Math.round(u.y),
          width: Math.max(1, Math.round(nativeTexture.width)),
          height: Math.max(1, Math.round(nativeTexture.height)),
          flipH: false,
        });
      }
      if (this._renderTexture == null) {
        this._renderTexture = RenderTexture.create({
          width: Math.max(1, Math.round(canvas.width)),
          height: Math.max(1, Math.round(canvas.height)),
        });
      }
      applicationRenderer.render({ container, target: this._renderTexture, clear: true });
      AvatarImage.attachCompositeHitMask(
        this._renderTexture,
        Math.max(1, Math.round(canvas.width)),
        Math.max(1, Math.round(canvas.height)),
        d,
      );
      let c = this._renderTexture;
      if (this._avatarSpriteData?.paletteIsGrayscale) {
        let f = renderPaletteMap(this._renderTexture, this._avatarSpriteData.reds, [], []);
        if (f == null) return null;
        AvatarImage.copyAlphaHitMaskProvider(c, f);
        if (this._outputTexture != null && this._outputTexture !== this._renderTexture) {
          AvatarImage.destroyTexture(this._outputTexture);
        }
        c = f;
      } else if (this._outputTexture != null && this._outputTexture !== this._renderTexture) {
        AvatarImage.destroyTexture(this._outputTexture);
      }
      this._outputTexture = c;
      return this._outputTexture;
    } finally {
      container.destroy({ children: true });
    }
  }
  getHeadRegPoints(e) {
    let imageContainer = this._cache?.getImageContainer(AvatarBodyPartType.HEAD, this._frameCounter) ?? null;
    return imageContainer == null
      ? new FlashPoint(0, 0)
      : new FlashPoint(imageContainer.regPoint.x, imageContainer.regPoint.y);
  }
  getFaceOffset(e) {
    let t = this._effectAnimationId == null ? null : this._avatarStructure?.getAnimation(this._effectAnimationId);
    if (t == null) return 0;
    let action = this._cache?.getBodyPartCache(AvatarBodyPartType.HEAD)?.getAction() ?? null;
    let a = t._rec31441fc2bca5(action, this._mainDirection, e);
    return this._scale === AvatarScaleType.LARGE ? a : a / 2;
  }
  _rfd9d83285a55e6(e) {
    let imageContainer = this._cache?.getImageContainer(AvatarBodyPartType.HEAD, this._frameCounter) ?? null;
    return imageContainer == null || imageContainer.faceOffset == null
      ? new FlashPoint(0, 0)
      : new FlashPoint(imageContainer.faceOffset.x, imageContainer.faceOffset.y);
  }
  getCroppedImage(e, t = 1) {
    if (this._mainAction == null) return null;
    if (!this._actionsSorted) {
      this.endActionAppends();
    }
    let canvas = this._avatarStructure?.getCanvas(this._scale, this._mainAction.definition?.geometryType ?? "");
    if (canvas == null) return null;
    let bitmapData = new BitmapData(canvas.width, canvas.height, true, 16777215);
    let bodyParts =
      this._avatarStructure?.getBodyParts(e, this._mainAction.definition?.geometryType ?? "", this._mainDirection) ??
      [];
    let o = null;
    let flashRectangle = new FlashRectangle();
    for (let i = bodyParts.length - 1; i >= 0; i--) {
      let imageContainer = this._cache?.getImageContainer(bodyParts[i], this._frameCounter) ?? null;
      if (imageContainer == null) continue;
      let image = imageContainer.image;
      if (image == null) {
        bitmapData.dispose();
        return null;
      }
      let regPoint = imageContainer.regPoint;
      bitmapData.copyPixels(image, image.rect, regPoint, null, null, true);
      flashRectangle.x = regPoint.x;
      flashRectangle.y = regPoint.y;
      flashRectangle.width = image.width;
      flashRectangle.height = image.height;
      o = o == null ? flashRectangle.clone() : o.union(flashRectangle);
    }
    if (o == null) {
      o = new FlashRectangle(0, 0, 1, 1);
    }
    let c = new BitmapData(o.width, o.height, true, 16777215);
    c.copyPixels(bitmapData, o, AvatarImage.DEFAULT_POINT, null, null, true);
    bitmapData.dispose();
    if (t !== 1) {
      c = BitmapHelper.resampleBitmapData(c, t);
    }
    return c;
  }
  getFullImage(e) {
    return this._fullImageCache.getValue(e) ?? null;
  }
  getFullImageTopCropY(e) {
    return this._fullImageTopCropYCache.getValue(e) ?? -1;
  }
  cacheFullImage(e, bitmapData, r) {
    this._fullImageCache.getValue(e)?.dispose();
    this._fullImageCache.remove(e);
    this._fullImageTopCropYCache.remove(e);
    this._fullImageCache.add(e, bitmapData);
    this._fullImageTopCropYCache.add(e, r | 0);
  }
  getAsset(e) {
    return TypeCast.as({ value: this._assets?.getAssetByName(e) ?? null, classType: BitmapDataAsset });
  }
  getAssetTexture(e) {
    return this.getAsset(e)?.nativeTexture ?? null;
  }
  getDirection() {
    return this._mainDirection;
  }
  initActionAppends() {
    this._actions = [];
    this._actionsSorted = false;
    this._currentActionsStr = "";
    this._useFullImageCache = false;
  }
  endActionAppends() {
    if (this.sortActions()) {
      for (let e of this._sortedActions)
        if (e.actionType === AvatarAction.EFFECT) {
          let t = Number.parseInt(e.actionParameter, 10);
          if (
            this._avatarStructure?.getAnimation(`${e.definition.state}.${e.actionParameter}`) == null &&
            !Number.isNaN(t) &&
            !(this._effectManager?.isReady(t) ?? true)
          ) {
            this._effectManager?.loadEffectData(t, this);
          }
        }
      this.resetActions();
      this.setActionsToParts();
    }
  }
  appendAction(e, ...t) {
    this._actionsSorted = false;
    let r = typeof t[0] == "string" ? t[0] : String(t[0] ?? "");
    switch (e) {
      case AvatarAction.POSTURE:
        switch (r) {
          case AvatarAction.POSTURE_LAY:
            if (this._mainDirection === 0) {
              this.setDirection(AvatarSetType.FULL, 4);
            } else {
              this.setDirection(AvatarSetType.FULL, 2);
            }
          case AvatarAction.POSTURE_WALK:
          case AvatarAction.POSTURE_STAND:
          case AvatarAction.POSTURE_SIT:
            this._useFullImageCache = true;
            this.addActionData(r);
            break;
          case AvatarAction.POSTURE_SWIM:
          case AvatarAction.POSTURE_FLOAT:
          case AvatarAction.POSTURE_SNOWWAR_RUN:
          case AvatarAction.POSTURE_SNOWWAR_PICK:
          case AvatarAction.POSTURE_SNOWWAR_THROW:
            this._useFullImageCache = false;
            this.addActionData(r);
            break;
          case AvatarAction.POSTURE_SNOWWAR_DIE_FRONT:
          case AvatarAction.POSTURE_SNOWWAR_DIE_BACK:
            this._useFullImageCache = false;
            this.addActionData(
              r,
              t[1] === AvatarAction.SNOWWAR_DIE_HOLD_PARAMETER ? AvatarAction.SNOWWAR_DIE_HOLD_PARAMETER : "",
            );
            break;
          default:
            break;
        }
        break;
      case AvatarAction.GESTURE:
        switch (r) {
          case AvatarAction.GESTURE_AGGRAVATED:
          case AvatarAction.GESTURE_SAD:
          case AvatarAction.GESTURE_SMILE:
          case AvatarAction.GESTURE_SURPRISED:
            this.addActionData(r);
            break;
        }
        break;
      case AvatarAction.EFFECT:
        if (["33", "34", "35", "36", "38", "39"].includes(r)) {
          this._useFullImageCache = true;
        }
      case AvatarAction.DANCE:
      case AvatarAction.TALK:
      case AvatarAction.EXPRESSION_WAVE:
      case AvatarAction.SLEEP:
      case AvatarAction.SIGN:
      case AvatarAction.EXPRESSION_RESPECT:
      case AvatarAction.EXPRESSION_BLOW_A_KISS:
      case AvatarAction.EXPRESSION_67:
      case AvatarAction.EXPRESSION_LAUGH:
      case AvatarAction.EXPRESSION_CRY:
      case AvatarAction.EXPRESSION_IDLE:
      case AvatarAction.EXPRESSION_SNOWBOARD_OLLIE:
      case AvatarAction.EXPRESSION_SNOWBORD_360:
      case AvatarAction.EXPRESSION_RIDE_JUMP:
        this.addActionData(e, r);
        break;
      case AvatarAction.CARRY_OBJECT:
      case AvatarAction.USE_OBJECT: {
        let parameterValue =
          (this._avatarStructure?.getActionDefinitionWithState(e) ?? null)?.getParameterValue(r) ?? r;
        this.addActionData(e, parameterValue);
        break;
      }
    }
    return true;
  }
  addActionData(e, t = "") {
    for (let a of this._actions) if (a.actionType === e && a.actionParameter === t) return;
    let r = this._frameCounter;
    if (e === AvatarAction.EFFECT && t === this._effectIdInUse.toString() && this._effectAnimationId != null) {
      r = this._effectAnimationStartFrame;
    }
    if (
      t === AvatarAction.SNOWWAR_DIE_HOLD_PARAMETER &&
      (e === AvatarAction.POSTURE_SNOWWAR_DIE_FRONT || e === AvatarAction.POSTURE_SNOWWAR_DIE_BACK) &&
      this._mainAction?.actionType === e &&
      this._mainAction.actionParameter === t
    ) {
      r = this._mainAction.startFrame;
    }
    this._actions.push(new ActiveActionData(e, t, r));
  }
  isAnimating() {
    return this._isAnimating || this._animationFrameCount > 1;
  }
  resetActions() {
    this._animationHasResetOnToggle = false;
    this._isAnimating = false;
    this._sprites = [];
    this._avatarSpriteData = null;
    this._directionAnimationId = null;
    this._directionAnimationStartFrame = 0;
    this._directionAnimationActionName = null;
    this.setDirectionOffset(0);
    this._effectAnimationId = null;
    this._effectAnimationStartFrame = 0;
    this._avatarStructure?.removeDynamicItems(this);
    this._mainAction = this._defaultAction;
    if (this._mainAction != null) {
      this._mainAction.definition = this._defaultAction?.definition ?? null;
      this.resetBodyPartCache(this._mainAction);
    }
    return true;
  }
  isHeadTurnPreventedByAction() {
    for (let e of this._sortedActions ?? []) {
      let actionDefinitionWithState = this._avatarStructure?.getActionDefinitionWithState(e.actionType) ?? null;
      if (
        !(e.actionType === AvatarAction.SLEEP && this._mainAction?.actionType !== AvatarAction.POSTURE_LAY) &&
        actionDefinitionWithState != null &&
        actionDefinitionWithState.getPreventHeadTurn(e.actionParameter)
      )
        return true;
    }
    return false;
  }
  sortActions() {
    let e = false;
    this._currentActionsStr = "";
    this._sortedActions = this._avatarStructure?.sortActions(this._actions) ?? [];
    this._animationFrameCount = this._avatarStructure?.maxFrames(this._sortedActions) ?? 0;
    if (this._sortedActions.length === 0) {
      this._canvasOffsets = [0, 0, 0];
      if (this._lastActionsStr !== "") {
        e = true;
        this._lastActionsStr = "";
      }
    } else {
      let t = false;
      let r = false;
      this._canvasOffsets = this._avatarStructure?.getCanvasOffsets(
        this._sortedActions,
        this._scale,
        this._mainDirection,
      ) ?? [0, 0, 0];
      for (let a of this._sortedActions)
        if (((this._currentActionsStr += a.actionType + a.actionParameter), a.actionType === AvatarAction.EFFECT)) {
          let s = Number.parseInt(a.actionParameter, 10);
          if (this._effectIdInUse !== s) {
            t = true;
          }
          this._effectIdInUse = s;
          r = true;
        }
      if (!r) {
        if (this._effectIdInUse > -1) {
          t = true;
        }
        this._effectIdInUse = -1;
      }
      if (t) {
        this._cache?.disposeInactiveActions(0);
      }
      if (this._lastActionsStr !== this._currentActionsStr) {
        e = true;
        this._lastActionsStr = this._currentActionsStr;
      }
    }
    this._actionsSorted = true;
    return e;
  }
  setActionsToParts() {
    if (this._sortedActions.length === 0) return;
    let e = this._sortedActions.map((r) => r.actionType);
    for (let r of this._sortedActions) {
      if (!r.definition?.isAnimation) continue;
      let animation = this._avatarStructure?.getAnimation(`${r.definition.state}.${r.actionParameter}`);
      if (animation?.hasOverriddenActions())
        for (let s of animation.overriddenActionNames() ?? [])
          if (e.includes(s)) {
            r.overridingAction = animation.overridingAction(s) ?? "";
          }
      if (animation?.resetOnToggle) {
        this._animationHasResetOnToggle = true;
      }
    }
    let timer = getTimer();
    for (let r of this._sortedActions) {
      if (
        r.definition == null ||
        (r.definition.isAnimation && r.actionParameter === "" && (r.actionParameter = "1"),
        this.setActionToParts(r, timer),
        !r.definition.isAnimation)
      )
        continue;
      this._isAnimating = r.definition.isAnimated(r.actionParameter);
      let animation = this._avatarStructure?.getAnimation(`${r.definition.state}.${r.actionParameter}`);
      if (animation == null) continue;
      if (r.actionType === AvatarAction.EFFECT) {
        this._effectAnimationId = animation.id;
        this._effectAnimationStartFrame = r.startFrame;
      }
      let spriteData = animation.spriteData;
      if (spriteData != null) {
        this._sprites = this._sprites.concat(spriteData);
      }
      if (animation.hasDirectionData()) {
        this._directionAnimationId = animation.id;
        this._directionAnimationStartFrame = r.startFrame;
        this._directionAnimationActionName = r.overridingAction;
      }
      if (animation.hasAvatarData()) {
        this._avatarSpriteData = animation.avatarData;
      }
    }
    this.updateDirectionOffset();
  }
  setActionToParts(mainAction, t) {
    if (!(mainAction.definition == null || mainAction.definition.assetPartDefinition === "")) {
      if (mainAction.definition.isMain) {
        this._mainAction = mainAction;
        this._cache?.setGeometryType(mainAction.definition.geometryType);
      }
      this._cache?.setAction(mainAction, t);
      this.disposeRenderedImage();
    }
  }
  resetBodyPartCache(mainAction) {
    if (!(mainAction.definition == null || mainAction.definition.assetPartDefinition === "")) {
      if (mainAction.definition.isMain) {
        this._mainAction = mainAction;
        this._cache?.setGeometryType(mainAction.definition.geometryType);
      }
      this._cache?.resetBodyPartCache(mainAction);
      this.disposeRenderedImage();
    }
  }
  getSpriteTint() {
    let colorTransform = this._avatarSpriteData?.colorTransform;
    if (
      colorTransform == null ||
      this._avatarSpriteData?.paletteIsGrayscale ||
      colorTransform.redOffset !== 0 ||
      colorTransform.greenOffset !== 0 ||
      colorTransform.blueOffset !== 0
    )
      return null;
    let t = Math.max(0, Math.min(255, Math.round(colorTransform.redMultiplier * 255)));
    let r = Math.max(0, Math.min(255, Math.round(colorTransform.greenMultiplier * 255)));
    let a = Math.max(0, Math.min(255, Math.round(colorTransform.blueMultiplier * 255)));
    return ((t << 16) | (r << 8) | a) >>> 0;
  }
  getSpriteAlphaMultiplier() {
    return this._avatarSpriteData?.colorTransform?.alphaMultiplier ?? 1;
  }
  disposeTextures() {
    if (this._outputTexture != null && this._outputTexture !== this._renderTexture) {
      AvatarImage.destroyTexture(this._outputTexture);
    }
    if (this._renderTexture != null) {
      this._renderTexture.destroy(true);
    }
    this._outputTexture = null;
    this._renderTexture = null;
  }
  disposeRenderedImage() {
    this._changes = true;
    if (this._outputTexture != null && this._outputTexture !== this._renderTexture) {
      AvatarImage.destroyTexture(this._outputTexture);
    }
    this._outputTexture = null;
  }
  static destroyTexture(e) {
    e.destroy?.(true);
  }
  static attachCompositeHitMask(e, t, r, a) {
    let source = e.source;
    if (source != null) {
      source.hitMask = void 0;
      source._alphaHitMaskProvider = () => AvatarImage.buildCompositeHitMask(t, r, a);
    }
  }
  static copyAlphaHitMaskProvider(e, t) {
    let source = e.source;
    let source2 = t.source;
    if (!(source == null || source2 == null)) {
      source2.hitMask = void 0;
      source2._alphaHitMaskProvider = source._alphaHitMaskProvider ?? null;
    }
  }
  static buildCompositeHitMask(e, t, r) {
    let a = Math.max(1, e) * Math.max(1, t);
    let uint32Array = new Uint32Array(Math.ceil(a / 32));
    for (let o of r) {
      let d = Math.max(1, Math.round(o.width));
      let c = Math.max(1, Math.round(o.height));
      for (let i = 0; i < c; i++) {
        let l = o.y + i;
        if (!(l < 0 || l >= t))
          for (let j = 0; j < d; j++) {
            let _ = o.x + j;
            if (_ < 0 || _ >= e) continue;
            let u = o.flipH ? d - 1 - j : j;
            if (!AvatarImage.isTexturePixelOpaque(o.texture, u, i)) continue;
            let p = _ + l * e;
            let m = p % 32;
            let v = (p / 32) | 0;
            uint32Array[v] |= 1 << m;
          }
      }
    }
    return uint32Array;
  }
  static isTexturePixelOpaque(e, t, r) {
    let source = e.source;
    if (source == null) return false;
    if (source.hitMask == null && source._alphaHitMaskProvider != null) {
      source.hitMask = source._alphaHitMaskProvider() ?? void 0;
    }
    let hitMask = source.hitMask;
    if (hitMask == null) return false;
    let o = t + e.frame.x;
    let d = r + e.frame.y;
    if (e.trim != null) {
      o -= e.trim.x;
      d -= e.trim.y;
    }
    let resolution = source.resolution ?? 1;
    let f = Math.max(1, Math.round((source.width ?? e.width) * resolution));
    let l = Math.round(o * resolution);
    let b = Math.round(d * resolution);
    if (l < 0 || b < 0) return false;
    let _ = l + b * f;
    let u = _ % 32;
    let p = (_ / 32) | 0;
    return (hitMask[p] & (1 << u)) !== 0;
  }
  get avatarSpriteData() {
    return this._avatarSpriteData;
  }
  convertToGrayscale(bitmapData, t = AvatarImage.CHANNELS_EQUAL) {
    let r = 0.33;
    let a = 0.33;
    let s = 0.33;
    switch (t) {
      case AvatarImage.CHANNELS_UNIQUE:
        r = 0.3;
        a = 0.59;
        s = 0.11;
        break;
      case AvatarImage.CHANNELS_RED:
        r = 1;
        a = 0;
        s = 0;
        break;
      case AvatarImage.CHANNELS_GREEN:
        r = 0;
        a = 1;
        s = 0;
        break;
      case AvatarImage.CHANNELS_BLUE:
        r = 0;
        a = 0;
        s = 1;
        break;
      case "CHANNELS_DESATURATED":
      case AvatarImage.CHANNELS_SATURATED:
        r = 0.3086;
        a = 0.6094;
        s = 0.082;
        break;
    }
    let flashColorMatrixFilter = new FlashColorMatrixFilter([
      r,
      a,
      s,
      0,
      0,
      r,
      a,
      s,
      0,
      0,
      r,
      a,
      s,
      0,
      0,
      0,
      0,
      0,
      1,
      0,
    ]);
    let bitmapData2 = new BitmapData(bitmapData.width, bitmapData.height, bitmapData.transparent, 4294967295);
    bitmapData2.copyPixels(bitmapData, bitmapData.rect, AvatarImage.DEFAULT_POINT, null, null, false);
    bitmapData2.applyFilter(bitmapData2, bitmapData2.rect, AvatarImage.DEFAULT_POINT, flashColorMatrixFilter);
    return bitmapData2;
  }
  isPlaceholder() {
    return false;
  }
  isBlocked() {
    return false;
  }
  forceActionUpdate() {
    this._lastActionsStr = "";
  }
  get animationHasResetOnToggle() {
    return this._animationHasResetOnToggle;
  }
  get mainAction() {
    return this._mainAction?.actionType ?? "";
  }
  disposeInactiveActionCache() {
    this._cache?.disposeInactiveActions();
  }
  avatarEffectReady(e) {
    if (e === this._effectIdInUse) {
      this.resetActions();
      this.setActionsToParts();
      this._animationHasResetOnToggle = true;
      this.disposeRenderedImage();
      if (this._effectListener != null && !this._effectListener.disposed) {
        this._effectListener.avatarEffectReady(e);
      }
    }
  }
  resetCache() {
    this._cache?.reset();
    for (let e of this._fullImageCache.getValues()) e?.dispose();
    this._fullImageCache.dispose();
    this._fullImageCache = new HabboMap();
    this._fullImageTopCropYCache.dispose();
    this._fullImageTopCropYCache = new HabboMap();
    this._cachedBodyParts = [];
    this._cachedBodyPartsDirection = -1;
    this._cachedBodyPartsGeometryType = null;
    this._cachedBodyPartsAvatarSet = null;
    this._lastActionsStr = "";
    this._actionsSorted = false;
    this.disposeRenderedImage();
    if (!this._isCachedImage) {
      this._image?.dispose();
    }
    this._image = null;
    this._isCachedImage = false;
    this.disposeCroppedTopImage();
    this._imageTopCropY = -1;
    this._frameCounter = 0;
  }
};
