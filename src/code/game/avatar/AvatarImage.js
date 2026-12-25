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
  constructor(avatarStructure, assets, figure, scale, effectManager, effectListener) {
    this._effectManager = effectManager;
    this._avatarStructure = avatarStructure;
    this._assets = assets;
    this._scale = scale ?? AvatarScaleType.LARGE;
    this._effectListener = effectListener;
    let isLargeToSmall = false;
    if (this._scale === AvatarScaleType.LARGE_TO_SMALL) {
      isLargeToSmall = true;
      this._scale = AvatarScaleType.SMALL;
    }
    if (figure == null) {
      figure = new AvatarFigureContainer("hr-893-45.hd-180-2.ch-210-66.lg-270-82.sh-300-91.wa-2007-.ri-1-");
    }
    this._figure = figure;
    this._cache = new AvatarImageCache(this._avatarStructure, this, this._assets, this._scale, isLargeToSmall);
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
      for (let fullImage of this._fullImageCache.getValues()) fullImage?.dispose();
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
  getPartColor(partType) {
    return this._avatarStructure == null || this._figure == null
      ? null
      : this._avatarStructure.getPartColor(this._figure, partType);
  }
  setDirection(avatarSet, direction) {
    direction |= 0;
    if (this._avatarStructure?.isMainAvatarSet(avatarSet)) {
      this._requestedDirection = direction;
    }
    if (avatarSet === AvatarSetType.HEAD || avatarSet === AvatarSetType.FULL) {
      this._requestedHeadDirection = direction;
    }
    this.setDirectionWithOffset(avatarSet, direction);
  }
  setDirectionWithOffset(avatarSet, direction) {
    direction = AvatarImage.normalizeDirection((direction + this._directionOffset) | 0);
    if (this._avatarStructure?.isMainAvatarSet(avatarSet)) {
      this._mainDirection = direction;
    }
    if (avatarSet === AvatarSetType.HEAD || avatarSet === AvatarSetType.FULL) {
      if (avatarSet === AvatarSetType.HEAD && this.isHeadTurnPreventedByAction()) {
        direction = this._mainDirection;
      }
      this._headDirection = direction;
    }
    this._cache?.setDirection(avatarSet, direction);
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
  static normalizeDirection(direction) {
    let directionCount = AvatarDirectionAngle.MAX_DIRECTION - AvatarDirectionAngle.MIN_DIRECTION + 1;
    return (
      ((((direction - AvatarDirectionAngle.MIN_DIRECTION) % directionCount) + directionCount) % directionCount) +
      AvatarDirectionAngle.MIN_DIRECTION
    );
  }
  setDirectionAngle(avatarSet, angle) {
    this.setDirection(avatarSet, Math.trunc(angle / 45));
  }
  getSprites() {
    return this._sprites;
  }
  getCanvasOffsets() {
    return this._canvasOffsets;
  }
  getLayerData(spriteDataContainer) {
    if (this._avatarStructure == null || spriteDataContainer.animation == null) return null;
    let frame = this._frameCounter;
    if (spriteDataContainer.animation.id === this._effectAnimationId) {
      frame -= this._effectAnimationStartFrame;
    }
    return this._avatarStructure.getBodyPartData(spriteDataContainer.animation.id, frame, spriteDataContainer.id);
  }
  updateAnimationByFrames(frames = 1) {
    this._frameCounter = (this._frameCounter + (frames | 0)) | 0;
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
    let directionOffset = 0;
    if (this._directionAnimationId != null) {
      let animation = this._avatarStructure?.getAnimation(this._directionAnimationId);
      if (animation != null) {
        directionOffset = animation.getDirectionOffset(
          (this._frameCounter - this._directionAnimationStartFrame) | 0,
          this._directionAnimationActionName,
        );
      }
    }
    this.setDirectionOffset(directionOffset);
  }
  getFullImageCacheKey() {
    if (!this._useFullImageCache) return null;
    if (this._sortedActions.length === 1 && this._mainDirection === this._headDirection) {
      let frameIndex = 0;
      if (this._currentActionsStr === "std" || this._currentActionsStr === "lay" || this._currentActionsStr === "sit") {
        frameIndex = this._frameCounter % AvatarImage.MAX_IDLE_FRAMES;
      } else {
        frameIndex = this._frameCounter % AvatarImage.MAX_OTHER_FRAMES;
      }
      return `${this._mainDirection}${this._currentActionsStr}${frameIndex}`;
    }
    if (this._sortedActions.length === 2)
      for (let action of this._sortedActions) {
        if (action.actionType === "fx" && ["33", "34", "35", "36"].includes(action.actionParameter))
          return `${this._mainDirection}${this._currentActionsStr}0`;
        if (action.actionType === "fx" && ["38", "39"].includes(action.actionParameter)) {
          let frameIndex = this._frameCounter % 11;
          return `${this._mainDirection}_${this._headDirection}${this._currentActionsStr}${frameIndex}`;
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
  getAvatarPartsForCamera(avatarSet) {
    if (
      this._mainAction == null ||
      this._avatarStructure?.getCanvas(this._scale, this._mainAction.definition?.geometryType ?? "") == null
    )
      return;
    let bodyParts = this.getBodyParts(avatarSet, this._mainAction.definition?.geometryType ?? "", this._mainDirection);
    for (let i = bodyParts.length - 1; i >= 0; i--)
      this._cache?.getImageContainer(bodyParts[i], this._frameCounter, true);
  }
  getImage(avatarSet, cloneImage, resampleFactor = 1) {
    return this.getImageInternal(avatarSet, cloneImage, resampleFactor, false);
  }
  getImageWithCroppedTop(avatarSet, cloneImage, resampleFactor = 1) {
    return this.getImageInternal(avatarSet, cloneImage, resampleFactor, true);
  }
  getImageInternal(avatarSet, cloneImage, resampleFactor, cropTop) {
    if (!this._changes && this._image != null)
      if (cropTop) {
        if (this._imageTopCropY < 0) this._changes = true;
        else return this.getCroppedTopImage(cloneImage);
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
        return cropTop ? this.getCroppedTopImage(cloneImage) : cloneImage ? fullImage.clone() : this._image;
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
    let bodyParts = this.getBodyParts(avatarSet, this._mainAction.definition?.geometryType ?? "", this._mainDirection);
    let image = this._image;
    let allCacheable = true;
    let topY = canvas.height;
    image.lock();
    try {
      image.fillRect(image.rect, 0);
      for (let i = bodyParts.length - 1; i >= 0; i--) {
        let bodyPartId = bodyParts[i];
        let imageContainer = this._cache?.getImageContainer(bodyPartId, this._frameCounter) ?? null;
        if (imageContainer == null) continue;
        allCacheable = allCacheable && imageContainer.isCacheable;
        let partImage = imageContainer.image;
        let position = imageContainer.regPoint.add(canvas.offset).add(canvas.regPoint);
        if (partImage != null) {
          image.copyPixels(partImage, partImage.rect, position, null, null, true);
          topY = Math.trunc(Math.min(topY, position.y));
        }
      }
      if (this._avatarSpriteData != null && !this._avatarSpriteData.paletteIsGrayscale) {
        image.copyChannel(image, image.rect, AvatarImage.DEFAULT_POINT, 2, 8);
      }
    } finally {
      image.unlock();
    }
    this._imageTopCropY = topY === canvas.height ? 0 : Math.max(0, Math.min(canvas.height - 1, topY));
    if (this._avatarSpriteData?.paletteIsGrayscale) {
      let grayscaleImage = this.convertToGrayscale(image);
      image.dispose();
      this._image = grayscaleImage;
      this._image.paletteMap(
        this._image,
        this._image.rect,
        AvatarImage.DEFAULT_POINT,
        this._avatarSpriteData.reds,
        [],
        [],
      );
    }
    if (fullImageCacheKey != null && allCacheable) {
      this.cacheFullImage(fullImageCacheKey, this._image.clone(), this._imageTopCropY);
    }
    if (resampleFactor !== 1) {
      this._image = BitmapHelper.resampleBitmapData(this._image, resampleFactor);
      this._imageTopCropY = Math.max(
        0,
        Math.min(this._image.height - 1, Math.trunc(Math.round(this._imageTopCropY * resampleFactor))),
      );
    }
    this._changes = false;
    return cropTop ? this.getCroppedTopImage(cloneImage) : cloneImage ? this._image.clone() : this._image;
  }
  getCroppedTopImage(cloneImage) {
    if (this._image == null) return null;
    if (this._imageTopCropY <= 0) {
      this.disposeCroppedTopImage();
      return cloneImage ? this._image.clone() : this._image;
    }
    let croppedHeight = Math.max(1, this._image.height - this._imageTopCropY);
    if (
      this._reusableBitmap == null ||
      this._reusableBitmap.width !== this._image.width ||
      this._reusableBitmap.height !== croppedHeight
    ) {
      this.disposeCroppedTopImage();
      this._reusableBitmap = new BitmapData(this._image.width, croppedHeight, true, 0);
    }
    let reusableBitmap = this._reusableBitmap;
    reusableBitmap.lock();
    try {
      reusableBitmap.fillRect(reusableBitmap.rect, 0);
      let flashRectangle = new FlashRectangle(0, this._imageTopCropY, this._image.width, croppedHeight);
      reusableBitmap.copyPixels(this._image, flashRectangle, AvatarImage.DEFAULT_POINT, null, null, true);
    } finally {
      reusableBitmap.unlock();
    }
    return cloneImage ? reusableBitmap.clone() : reusableBitmap;
  }
  disposeCroppedTopImage() {
    if (this._reusableBitmap != null) {
      this._reusableBitmap.dispose();
      this._reusableBitmap = null;
    }
  }
  getImageTexture(avatarSet, resampleFactor = 1) {
    if (resampleFactor !== 1 || this._cache == null || this._mainAction == null)
      return this.getImage(avatarSet, false, resampleFactor)?.texture ?? null;
    if (!this._actionsSorted) {
      this.endActionAppends();
    }
    let applicationRenderer = getApplicationRenderer();
    if (applicationRenderer?.name === "canvas" && this._avatarSpriteData?.paletteIsGrayscale)
      return this.getImage(avatarSet, false, resampleFactor)?.texture ?? null;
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
    let bodyParts = this.getBodyParts(avatarSet, this._mainAction.definition?.geometryType ?? "", this._mainDirection);
    let container = new Container();
    let hitMaskParts = [];
    try {
      for (let i = bodyParts.length - 1; i >= 0; i--) {
        let bodyPartId = bodyParts[i];
        let nativeImageContainer = this._cache.getNativeImageContainer(bodyPartId, this._frameCounter);
        if (nativeImageContainer == null) continue;
        let nativeTexture = nativeImageContainer.nativeTexture;
        if (nativeTexture == null) return null;
        let position = nativeImageContainer.regPoint.add(canvas.offset).add(canvas.regPoint);
        let sprite = new Sprite(nativeTexture);
        sprite.position.set(position.x, position.y);
        let spriteTint = this.getSpriteTint();
        if (spriteTint != null) {
          sprite.tint = spriteTint;
        }
        let spriteAlphaMultiplier = this.getSpriteAlphaMultiplier();
        if (spriteAlphaMultiplier !== 1) {
          sprite.alpha = spriteAlphaMultiplier;
        }
        container.addChild(sprite);
        hitMaskParts.push({
          texture: nativeTexture,
          x: Math.round(position.x),
          y: Math.round(position.y),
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
        hitMaskParts,
      );
      let outputTexture = this._renderTexture;
      if (this._avatarSpriteData?.paletteIsGrayscale) {
        let paletteTexture = renderPaletteMap(this._renderTexture, this._avatarSpriteData.reds, [], []);
        if (paletteTexture == null) return null;
        AvatarImage.copyAlphaHitMaskProvider(outputTexture, paletteTexture);
        if (this._outputTexture != null && this._outputTexture !== this._renderTexture) {
          AvatarImage.destroyTexture(this._outputTexture);
        }
        outputTexture = paletteTexture;
      } else if (this._outputTexture != null && this._outputTexture !== this._renderTexture) {
        AvatarImage.destroyTexture(this._outputTexture);
      }
      this._outputTexture = outputTexture;
      return this._outputTexture;
    } finally {
      container.destroy({ children: true });
    }
  }
  getHeadRegPoints(unused) {
    let imageContainer = this._cache?.getImageContainer(AvatarBodyPartType.HEAD, this._frameCounter) ?? null;
    return imageContainer == null
      ? new FlashPoint(0, 0)
      : new FlashPoint(imageContainer.regPoint.x, imageContainer.regPoint.y);
  }
  getFaceOffset(cannotStandUp) {
    let animation =
      this._effectAnimationId == null ? null : this._avatarStructure?.getAnimation(this._effectAnimationId);
    if (animation == null) return 0;
    let action = this._cache?.getBodyPartCache(AvatarBodyPartType.HEAD)?.getAction() ?? null;
    let offset = animation.getFaceOffsetY(action, this._mainDirection, cannotStandUp);
    return this._scale === AvatarScaleType.LARGE ? offset : offset / 2;
  }
  getFaceOffsetPoint(unused) {
    let imageContainer = this._cache?.getImageContainer(AvatarBodyPartType.HEAD, this._frameCounter) ?? null;
    return imageContainer == null || imageContainer.faceOffset == null
      ? new FlashPoint(0, 0)
      : new FlashPoint(imageContainer.faceOffset.x, imageContainer.faceOffset.y);
  }
  getCroppedImage(avatarSet, resampleFactor = 1) {
    if (this._mainAction == null) return null;
    if (!this._actionsSorted) {
      this.endActionAppends();
    }
    let canvas = this._avatarStructure?.getCanvas(this._scale, this._mainAction.definition?.geometryType ?? "");
    if (canvas == null) return null;
    let bitmapData = new BitmapData(canvas.width, canvas.height, true, 16777215);
    let bodyParts =
      this._avatarStructure?.getBodyParts(
        avatarSet,
        this._mainAction.definition?.geometryType ?? "",
        this._mainDirection,
      ) ?? [];
    let bounds = null;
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
      bounds = bounds == null ? flashRectangle.clone() : bounds.union(flashRectangle);
    }
    if (bounds == null) {
      bounds = new FlashRectangle(0, 0, 1, 1);
    }
    let croppedImage = new BitmapData(bounds.width, bounds.height, true, 16777215);
    croppedImage.copyPixels(bitmapData, bounds, AvatarImage.DEFAULT_POINT, null, null, true);
    bitmapData.dispose();
    if (resampleFactor !== 1) {
      croppedImage = BitmapHelper.resampleBitmapData(croppedImage, resampleFactor);
    }
    return croppedImage;
  }
  getFullImage(cacheKey) {
    return this._fullImageCache.getValue(cacheKey) ?? null;
  }
  getFullImageTopCropY(cacheKey) {
    return this._fullImageTopCropYCache.getValue(cacheKey) ?? -1;
  }
  cacheFullImage(cacheKey, bitmapData, topCropY) {
    this._fullImageCache.getValue(cacheKey)?.dispose();
    this._fullImageCache.remove(cacheKey);
    this._fullImageTopCropYCache.remove(cacheKey);
    this._fullImageCache.add(cacheKey, bitmapData);
    this._fullImageTopCropYCache.add(cacheKey, topCropY | 0);
  }
  getAsset(name) {
    return TypeCast.as({ value: this._assets?.getAssetByName(name) ?? null, classType: BitmapDataAsset });
  }
  getAssetTexture(name) {
    return this.getAsset(name)?.nativeTexture ?? null;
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
      for (let action of this._sortedActions)
        if (action.actionType === AvatarAction.EFFECT) {
          let effectId = Number.parseInt(action.actionParameter, 10);
          if (
            this._avatarStructure?.getAnimation(`${action.definition.state}.${action.actionParameter}`) == null &&
            !Number.isNaN(effectId) &&
            !(this._effectManager?.isReady(effectId) ?? true)
          ) {
            this._effectManager?.loadEffectData(effectId, this);
          }
        }
      this.resetActions();
      this.setActionsToParts();
    }
  }
  appendAction(actionType, ...actionArgs) {
    this._actionsSorted = false;
    let actionParameter = typeof actionArgs[0] == "string" ? actionArgs[0] : String(actionArgs[0] ?? "");
    switch (actionType) {
      case AvatarAction.POSTURE:
        switch (actionParameter) {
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
            this.addActionData(actionParameter);
            break;
          case AvatarAction.POSTURE_SWIM:
          case AvatarAction.POSTURE_FLOAT:
          case AvatarAction.POSTURE_SNOWWAR_RUN:
          case AvatarAction.POSTURE_SNOWWAR_PICK:
          case AvatarAction.POSTURE_SNOWWAR_THROW:
            this._useFullImageCache = false;
            this.addActionData(actionParameter);
            break;
          case AvatarAction.POSTURE_SNOWWAR_DIE_FRONT:
          case AvatarAction.POSTURE_SNOWWAR_DIE_BACK:
            this._useFullImageCache = false;
            this.addActionData(
              actionParameter,
              actionArgs[1] === AvatarAction.SNOWWAR_DIE_HOLD_PARAMETER ? AvatarAction.SNOWWAR_DIE_HOLD_PARAMETER : "",
            );
            break;
          default:
            break;
        }
        break;
      case AvatarAction.GESTURE:
        switch (actionParameter) {
          case AvatarAction.GESTURE_AGGRAVATED:
          case AvatarAction.GESTURE_SAD:
          case AvatarAction.GESTURE_SMILE:
          case AvatarAction.GESTURE_SURPRISED:
            this.addActionData(actionParameter);
            break;
        }
        break;
      case AvatarAction.EFFECT:
        if (["33", "34", "35", "36", "38", "39"].includes(actionParameter)) {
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
        this.addActionData(actionType, actionParameter);
        break;
      case AvatarAction.CARRY_OBJECT:
      case AvatarAction.USE_OBJECT: {
        let parameterValue =
          (this._avatarStructure?.getActionDefinitionWithState(actionType) ?? null)?.getParameterValue(
            actionParameter,
          ) ?? actionParameter;
        this.addActionData(actionType, parameterValue);
        break;
      }
    }
    return true;
  }
  addActionData(actionType, actionParameter = "") {
    for (let action of this._actions)
      if (action.actionType === actionType && action.actionParameter === actionParameter) return;
    let startFrame = this._frameCounter;
    if (
      actionType === AvatarAction.EFFECT &&
      actionParameter === this._effectIdInUse.toString() &&
      this._effectAnimationId != null
    ) {
      startFrame = this._effectAnimationStartFrame;
    }
    if (
      actionParameter === AvatarAction.SNOWWAR_DIE_HOLD_PARAMETER &&
      (actionType === AvatarAction.POSTURE_SNOWWAR_DIE_FRONT || actionType === AvatarAction.POSTURE_SNOWWAR_DIE_BACK) &&
      this._mainAction?.actionType === actionType &&
      this._mainAction.actionParameter === actionParameter
    ) {
      startFrame = this._mainAction.startFrame;
    }
    this._actions.push(new ActiveActionData(actionType, actionParameter, startFrame));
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
    for (let action of this._sortedActions ?? []) {
      let actionDefinitionWithState = this._avatarStructure?.getActionDefinitionWithState(action.actionType) ?? null;
      if (
        !(action.actionType === AvatarAction.SLEEP && this._mainAction?.actionType !== AvatarAction.POSTURE_LAY) &&
        actionDefinitionWithState != null &&
        actionDefinitionWithState.getPreventHeadTurn(action.actionParameter)
      )
        return true;
    }
    return false;
  }
  sortActions() {
    let actionsChanged = false;
    this._currentActionsStr = "";
    this._sortedActions = this._avatarStructure?.sortActions(this._actions) ?? [];
    this._animationFrameCount = this._avatarStructure?.maxFrames(this._sortedActions) ?? 0;
    if (this._sortedActions.length === 0) {
      this._canvasOffsets = [0, 0, 0];
      if (this._lastActionsStr !== "") {
        actionsChanged = true;
        this._lastActionsStr = "";
      }
    } else {
      let effectChanged = false;
      let hasEffect = false;
      this._canvasOffsets = this._avatarStructure?.getCanvasOffsets(
        this._sortedActions,
        this._scale,
        this._mainDirection,
      ) ?? [0, 0, 0];
      for (let action of this._sortedActions)
        if (
          ((this._currentActionsStr += action.actionType + action.actionParameter),
          action.actionType === AvatarAction.EFFECT)
        ) {
          let effectId = Number.parseInt(action.actionParameter, 10);
          if (this._effectIdInUse !== effectId) {
            effectChanged = true;
          }
          this._effectIdInUse = effectId;
          hasEffect = true;
        }
      if (!hasEffect) {
        if (this._effectIdInUse > -1) {
          effectChanged = true;
        }
        this._effectIdInUse = -1;
      }
      if (effectChanged) {
        this._cache?.disposeInactiveActions(0);
      }
      if (this._lastActionsStr !== this._currentActionsStr) {
        actionsChanged = true;
        this._lastActionsStr = this._currentActionsStr;
      }
    }
    this._actionsSorted = true;
    return actionsChanged;
  }
  setActionsToParts() {
    if (this._sortedActions.length === 0) return;
    let actionTypes = this._sortedActions.map((action) => action.actionType);
    for (let action of this._sortedActions) {
      if (!action.definition?.isAnimation) continue;
      let animation = this._avatarStructure?.getAnimation(`${action.definition.state}.${action.actionParameter}`);
      if (animation?.hasOverriddenActions())
        for (let overriddenActionName of animation.overriddenActionNames() ?? [])
          if (actionTypes.includes(overriddenActionName)) {
            action.overridingAction = animation.overridingAction(overriddenActionName) ?? "";
          }
      if (animation?.resetOnToggle) {
        this._animationHasResetOnToggle = true;
      }
    }
    let timer = getTimer();
    for (let action of this._sortedActions) {
      if (
        action.definition == null ||
        (action.definition.isAnimation && action.actionParameter === "" && (action.actionParameter = "1"),
        this.setActionToParts(action, timer),
        !action.definition.isAnimation)
      )
        continue;
      this._isAnimating = action.definition.isAnimated(action.actionParameter);
      let animation = this._avatarStructure?.getAnimation(`${action.definition.state}.${action.actionParameter}`);
      if (animation == null) continue;
      if (action.actionType === AvatarAction.EFFECT) {
        this._effectAnimationId = animation.id;
        this._effectAnimationStartFrame = action.startFrame;
      }
      let spriteData = animation.spriteData;
      if (spriteData != null) {
        this._sprites = this._sprites.concat(spriteData);
      }
      if (animation.hasDirectionData()) {
        this._directionAnimationId = animation.id;
        this._directionAnimationStartFrame = action.startFrame;
        this._directionAnimationActionName = action.overridingAction;
      }
      if (animation.hasAvatarData()) {
        this._avatarSpriteData = animation.avatarData;
      }
    }
    this.updateDirectionOffset();
  }
  setActionToParts(mainAction, timer) {
    if (!(mainAction.definition == null || mainAction.definition.assetPartDefinition === "")) {
      if (mainAction.definition.isMain) {
        this._mainAction = mainAction;
        this._cache?.setGeometryType(mainAction.definition.geometryType);
      }
      this._cache?.setAction(mainAction, timer);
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
    let red = Math.max(0, Math.min(255, Math.round(colorTransform.redMultiplier * 255)));
    let green = Math.max(0, Math.min(255, Math.round(colorTransform.greenMultiplier * 255)));
    let blue = Math.max(0, Math.min(255, Math.round(colorTransform.blueMultiplier * 255)));
    return ((red << 16) | (green << 8) | blue) >>> 0;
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
  static destroyTexture(texture) {
    texture.destroy?.(true);
  }
  static attachCompositeHitMask(texture, width, height, parts) {
    let source = texture.source;
    if (source != null) {
      source.hitMask = void 0;
      source._alphaHitMaskProvider = () => AvatarImage.buildCompositeHitMask(width, height, parts);
    }
  }
  static copyAlphaHitMaskProvider(sourceTexture, targetTexture) {
    let source = sourceTexture.source;
    let targetSource = targetTexture.source;
    if (!(source == null || targetSource == null)) {
      targetSource.hitMask = void 0;
      targetSource._alphaHitMaskProvider = source._alphaHitMaskProvider ?? null;
    }
  }
  static buildCompositeHitMask(width, height, parts) {
    let pixelCount = Math.max(1, width) * Math.max(1, height);
    let uint32Array = new Uint32Array(Math.ceil(pixelCount / 32));
    for (let part of parts) {
      let partWidth = Math.max(1, Math.round(part.width));
      let partHeight = Math.max(1, Math.round(part.height));
      for (let i = 0; i < partHeight; i++) {
        let canvasY = part.y + i;
        if (!(canvasY < 0 || canvasY >= height))
          for (let j = 0; j < partWidth; j++) {
            let canvasX = part.x + j;
            if (canvasX < 0 || canvasX >= width) continue;
            let textureX = part.flipH ? partWidth - 1 - j : j;
            if (!AvatarImage.isTexturePixelOpaque(part.texture, textureX, i)) continue;
            let pixelIndex = canvasX + canvasY * width;
            let bitOffset = pixelIndex % 32;
            let wordIndex = (pixelIndex / 32) | 0;
            uint32Array[wordIndex] |= 1 << bitOffset;
          }
      }
    }
    return uint32Array;
  }
  static isTexturePixelOpaque(texture, localX, localY) {
    let source = texture.source;
    if (source == null) return false;
    if (source.hitMask == null && source._alphaHitMaskProvider != null) {
      source.hitMask = source._alphaHitMaskProvider() ?? void 0;
    }
    let hitMask = source.hitMask;
    if (hitMask == null) return false;
    let frameX = localX + texture.frame.x;
    let frameY = localY + texture.frame.y;
    if (texture.trim != null) {
      frameX -= texture.trim.x;
      frameY -= texture.trim.y;
    }
    let resolution = source.resolution ?? 1;
    let sourceWidth = Math.max(1, Math.round((source.width ?? texture.width) * resolution));
    let pixelX = Math.round(frameX * resolution);
    let pixelY = Math.round(frameY * resolution);
    if (pixelX < 0 || pixelY < 0) return false;
    let pixelIndex = pixelX + pixelY * sourceWidth;
    let bitOffset = pixelIndex % 32;
    let wordIndex = (pixelIndex / 32) | 0;
    return (hitMask[wordIndex] & (1 << bitOffset)) !== 0;
  }
  get avatarSpriteData() {
    return this._avatarSpriteData;
  }
  convertToGrayscale(bitmapData, channels = AvatarImage.CHANNELS_EQUAL) {
    let red = 0.33;
    let green = 0.33;
    let blue = 0.33;
    switch (channels) {
      case AvatarImage.CHANNELS_UNIQUE:
        red = 0.3;
        green = 0.59;
        blue = 0.11;
        break;
      case AvatarImage.CHANNELS_RED:
        red = 1;
        green = 0;
        blue = 0;
        break;
      case AvatarImage.CHANNELS_GREEN:
        red = 0;
        green = 1;
        blue = 0;
        break;
      case AvatarImage.CHANNELS_BLUE:
        red = 0;
        green = 0;
        blue = 1;
        break;
      case "CHANNELS_DESATURATED":
      case AvatarImage.CHANNELS_SATURATED:
        red = 0.3086;
        green = 0.6094;
        blue = 0.082;
        break;
    }
    let flashColorMatrixFilter = new FlashColorMatrixFilter([
      red,
      green,
      blue,
      0,
      0,
      red,
      green,
      blue,
      0,
      0,
      red,
      green,
      blue,
      0,
      0,
      0,
      0,
      0,
      1,
      0,
    ]);
    let grayscaleBitmap = new BitmapData(bitmapData.width, bitmapData.height, bitmapData.transparent, 4294967295);
    grayscaleBitmap.copyPixels(bitmapData, bitmapData.rect, AvatarImage.DEFAULT_POINT, null, null, false);
    grayscaleBitmap.applyFilter(
      grayscaleBitmap,
      grayscaleBitmap.rect,
      AvatarImage.DEFAULT_POINT,
      flashColorMatrixFilter,
    );
    return grayscaleBitmap;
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
  avatarEffectReady(effectId) {
    if (effectId === this._effectIdInUse) {
      this.resetActions();
      this.setActionsToParts();
      this._animationHasResetOnToggle = true;
      this.disposeRenderedImage();
      if (this._effectListener != null && !this._effectListener.disposed) {
        this._effectListener.avatarEffectReady(effectId);
      }
    }
  }
  resetCache() {
    this._cache?.reset();
    for (let fullImage of this._fullImageCache.getValues()) fullImage?.dispose();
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
