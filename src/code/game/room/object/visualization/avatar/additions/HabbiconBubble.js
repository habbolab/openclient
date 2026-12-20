var HabbiconBubble = class HabbiconBubble {
  constructor(id, habbiconId, triggerSequence, avatar) {
    this._id = id;
    this._habbiconId = habbiconId;
    this._triggerSequence = triggerSequence;
    this._avatar = avatar;
  }
  static {
    __name(this, "HabbiconBubble");
  }
  static DEFAULT_VISIBLE_DURATION_MS = 3e3;
  static INTRO_DURATION_MS = 180;
  static INTRO_START_OFFSET_Y = 12;
  static FADE_IN_DURATION_MS = 150;
  static FADE_OUT_DURATION_MS = 350;
  static BACKGROUND_VISIBLE_DURATION_MS = HabbiconBubble.DEFAULT_VISIBLE_DURATION_MS + 350;
  static BACKGROUND_FADE_OUT_DURATION_MS = HabbiconBubble.FADE_OUT_DURATION_MS + 180;
  static ROOM_LARGE_OFFSET_X = -20;
  static ROOM_LARGE_OFFSET_Y = -126;
  static ROOM_SMALL_OFFSET_X = -10;
  static ROOM_SMALL_OFFSET_Y = -65;
  static DEFAULT_RELATIVE_DEPTH = -0.2;
  static OUTLINE_THICKNESS = 2;
  static OUTLINE_COLOR = 4294967295;
  static _outlineBitmapCache = {};
  static _mirroredBitmapCache = {};
  static BACKGROUND_SHADOW_PADDING = 5;
  static OUTLINE_AND_SHADOW_PADDING = HabbiconBubble.OUTLINE_THICKNESS + HabbiconBubble.BACKGROUND_SHADOW_PADDING;
  static BACKGROUND_SHADOW_OFFSET_X = 1.5;
  static BACKGROUND_SHADOW_OFFSET_Y = 2;
  static BACKGROUND_SHADOW_BLUR = 6;
  static BACKGROUND_SHADOW_ALPHA = 0.55;
  static BACKGROUND_SHADOW_BLUR_QUALITY = 2;
  static BACKGROUND_SHADOW_COLOR = 0;
  static _backgroundShadowBitmapCache = {};
  _scale = 0;
  _cachedSpriteOffset = 0;
  _hasCachedSpriteState = false;
  _cachedSpriteAlpha = 0;
  _bitmap_ = null;
  _bitmapIsShared = false;
  _bitmapHasPadding = false;
  _bitmapSize = 0;
  _resolvedBitmapIsShared = false;
  _resolvedBitmapHasPadding = false;
  _resolvedBitmapSize = 0;
  _runtimeAsset = null;
  _bubbleStartTime = 0;
  _fadeStartTime = 0;
  _finishTime = 0;
  _iconEndTime = 0;
  _backgroundFadeOutStartTime = 0;
  _backgroundEndTime = 0;
  _frameIndex = -1;
  _lastComposedSourceAlpha = -1;
  _lastComposedBackgroundAlpha = -1;
  _assetIsAnimated = false;
  _initialized = false;
  _isFinished = false;
  _relativeDepth = HabbiconBubble.DEFAULT_RELATIVE_DEPTH;
  _mirrorResolved = false;
  _shouldMirror = false;
  _isPartOfStack = false;
  get id() {
    return this._id;
  }
  get habbiconId() {
    return this._habbiconId;
  }
  get triggerSequence() {
    return this._triggerSequence;
  }
  get disposed() {
    return this._avatar == null;
  }
  set relativeDepth(relativeDepth) {
    this._relativeDepth = relativeDepth;
  }
  get isPartOfStack() {
    return this._isPartOfStack;
  }
  set isPartOfStack(isPartOfStack) {
    this._isPartOfStack = isPartOfStack;
  }
  get contributesToStackLayout() {
    return true;
  }
  get invisible() {
    return false;
  }
  get isFinished() {
    return false;
  }
  get requiresAnimationTick() {
    return true;
  }
  dispose() {
    if (this._bitmap_ != null && !this._bitmapIsShared) {
      this._bitmap_.dispose();
    }
    this._bitmap_ = null;
    this._bitmapIsShared = false;
    this._bitmapHasPadding = false;
    this._bitmapSize = 0;
    this._resolvedBitmapIsShared = false;
    this._resolvedBitmapHasPadding = false;
    this._resolvedBitmapSize = 0;
    this._iconEndTime = 0;
    this._backgroundFadeOutStartTime = 0;
    this._backgroundEndTime = 0;
    this._lastComposedSourceAlpha = -1;
    this._lastComposedBackgroundAlpha = -1;
    this._initialized = false;
    this._isFinished = false;
    this._mirrorResolved = false;
    this._shouldMirror = false;
    this._avatar = null;
  }
  update(roomObjectSprite, scale) {
    let isFirstUpdate = !this._initialized;
    if (!roomObjectSprite) return;
    if (this._isFinished || (this._finishTime > 0 && getTimer() >= this._finishTime)) {
      this._isFinished = true;
      roomObjectSprite.alpha = 0;
      roomObjectSprite.visible = false;
      return;
    }
    this._scale = scale;
    if (isFirstUpdate) {
      this._runtimeAsset = HabbiconAssetManager.getRuntimeAsset(this._habbiconId);
      this._assetIsAnimated = this._runtimeAsset != null && !!this._runtimeAsset.animated;
      this._bubbleStartTime = getTimer();
      this._frameIndex = this.resolveFrameIndex(0);
      this.configureTiming();
      this.applyFrame(
        this.resolveBitmap(
          scale,
          this.resolveAlpha(this._bubbleStartTime),
          this.resolveBackgroundAlpha(this._bubbleStartTime),
        ),
      );
      this._initialized = true;
    }
    let elapsed = getTimer() - this._bubbleStartTime;
    let postureOffset = scale < 48 ? 32 : 64;
    let offsetX = scale < 48 ? HabbiconBubble.ROOM_SMALL_OFFSET_X : HabbiconBubble.ROOM_LARGE_OFFSET_X;
    let offsetY = this._isPartOfStack
      ? 0
      : scale < 48
        ? HabbiconBubble.ROOM_SMALL_OFFSET_Y
        : HabbiconBubble.ROOM_LARGE_OFFSET_Y;
    if (!this._isPartOfStack && this._avatar.posture === "sit") {
      offsetY += postureOffset / 2;
    } else {
      if (!this._isPartOfStack && this._avatar.posture === "lay") {
        offsetY += postureOffset;
      }
    }
    roomObjectSprite.asset = this._bitmap_;
    roomObjectSprite.offsetX = offsetX + this.resolveFrameAnchorCompensationX();
    roomObjectSprite.offsetY =
      offsetY + this.getIntroOffsetY(elapsed) + this.resolveStackAwareFrameAnchorCompensationY();
    roomObjectSprite.relativeDepth = this._relativeDepth;
    if (isFirstUpdate) {
      roomObjectSprite.visible = true;
      roomObjectSprite.alpha = 255;
      this._cachedSpriteOffset = 0;
      this._hasCachedSpriteState = false;
      this._cachedSpriteAlpha = 0;
    }
  }
  animate(roomObjectSprite) {
    if (!roomObjectSprite) return false;
    let timer = getTimer();
    let elapsed = timer - this._bubbleStartTime;
    this._runtimeAsset = HabbiconAssetManager.getRuntimeAsset(this._habbiconId);
    if (this._runtimeAsset != null && !!this._runtimeAsset.animated !== this._assetIsAnimated) {
      this._assetIsAnimated = !!this._runtimeAsset.animated;
      this.configureTiming();
    }
    let frameIndex = this.resolveFrameIndex(elapsed);
    let changed = false;
    if (this._runtimeAsset != null && frameIndex !== this._frameIndex) {
      this._frameIndex = frameIndex;
      changed = true;
    }
    let sourceAlpha = this.resolveAlpha(timer);
    let backgroundAlpha = this.resolveBackgroundAlpha(timer);
    if (sourceAlpha !== this._lastComposedSourceAlpha || backgroundAlpha !== this._lastComposedBackgroundAlpha) {
      changed = true;
    }
    if (changed) {
      this.applyFrame(this.resolveBitmap(this._scale, sourceAlpha, backgroundAlpha));
    }
    if (this._bitmap_ != null) {
      roomObjectSprite.asset = this._bitmap_;
    }
    roomObjectSprite.relativeDepth = this._relativeDepth;
    let offsetY = this._isPartOfStack
      ? 0
      : this._scale < 48
        ? HabbiconBubble.ROOM_SMALL_OFFSET_Y
        : HabbiconBubble.ROOM_LARGE_OFFSET_Y;
    if (!this._isPartOfStack && this._avatar.posture === "sit") {
      offsetY += 32;
    } else {
      if (!this._isPartOfStack && this._avatar.posture === "lay") {
        offsetY += 64;
      }
    }
    roomObjectSprite.offsetY =
      offsetY + this.getIntroOffsetY(elapsed) + this.resolveStackAwareFrameAnchorCompensationY();
    roomObjectSprite.offsetX =
      (this._scale < 48 ? HabbiconBubble.ROOM_SMALL_OFFSET_X : HabbiconBubble.ROOM_LARGE_OFFSET_X) +
      this.resolveFrameAnchorCompensationX();
    return timer >= this._finishTime
      ? ((this._isFinished = true), (roomObjectSprite.alpha = 0), (roomObjectSprite.visible = false), true)
      : (roomObjectSprite.alpha !== 255 && (roomObjectSprite.alpha = 255),
        (roomObjectSprite.visible = Math.max(sourceAlpha, backgroundAlpha) > 0),
        true);
  }
  resolveBitmap(scale, lastComposedSourceAlpha = -1, lastComposedBackgroundAlpha = -1) {
    let bitmap;
    let size = scale < 48 ? 20 : 40;
    let isSmall = scale < 48;
    if (lastComposedSourceAlpha < 0) {
      lastComposedSourceAlpha = this.resolveAlpha(getTimer());
    }
    if (lastComposedBackgroundAlpha < 0) {
      lastComposedBackgroundAlpha = this.resolveBackgroundAlpha(getTimer());
    }
    this._resolvedBitmapIsShared = false;
    this._resolvedBitmapHasPadding = false;
    this._resolvedBitmapSize = size;
    if (
      this._runtimeAsset != null &&
      Array.isArray(this._runtimeAsset.frames) &&
      this._runtimeAsset.frames.length > 0
    ) {
      let frames = this._runtimeAsset.frames;
      if (this._frameIndex < 0 || this._frameIndex >= frames.length) {
        this._frameIndex = 0;
      }
      bitmap = isSmall ? frames[this._frameIndex].smallBitmap : frames[this._frameIndex].bitmap;
    } else bitmap = HabbiconAssetManager.getPreviewBitmap(this._habbiconId, isSmall);
    if (bitmap != null) {
      this._resolvedBitmapIsShared = false;
      this._resolvedBitmapHasPadding = true;
      this._resolvedBitmapSize =
        bitmap.width + HabbiconBubble.OUTLINE_THICKNESS * 2 + HabbiconBubble.BACKGROUND_SHADOW_PADDING * 2;
      this._lastComposedSourceAlpha = lastComposedSourceAlpha;
      this._lastComposedBackgroundAlpha = lastComposedBackgroundAlpha;
      let cacheKey = this.createOutlineBitmapCacheKey(isSmall);
      if (this.shouldMirrorHabbicon()) {
        cacheKey += ":mirrored";
        bitmap = HabbiconBubble.getMirroredBitmap(bitmap, cacheKey);
      }
      let outlineBitmap = HabbiconBubble.getOutlineBitmap(bitmap, cacheKey);
      return this.composeBitmap(
        bitmap,
        outlineBitmap,
        HabbiconBubble.getBackgroundShadowBitmap(outlineBitmap, cacheKey),
        this._bitmap_,
        lastComposedSourceAlpha,
        lastComposedBackgroundAlpha,
      );
    }
    return this._bitmap_ != null && !this._bitmapIsShared && this._bitmapSize === size
      ? this._bitmap_
      : this.createBitmap(size, this.seededColor(this._habbiconId * 37));
  }
  applyFrame(bitmapData) {
    this.setBitmap(bitmapData, this._resolvedBitmapIsShared, this._resolvedBitmapSize, this._resolvedBitmapHasPadding);
  }
  setBitmap(bitmap_, bitmapIsShared, bitmapSize, bitmapHasPadding) {
    if (this._bitmap_ === bitmap_) {
      this._bitmapIsShared = bitmapIsShared;
      this._bitmapSize = bitmapSize;
      this._bitmapHasPadding = bitmapHasPadding;
      return;
    }
    if (this._bitmap_ != null && !this._bitmapIsShared) {
      this._bitmap_.dispose();
    }
    this._bitmap_ = bitmap_;
    this._bitmapIsShared = bitmapIsShared;
    this._bitmapSize = bitmapSize;
    this._bitmapHasPadding = bitmapHasPadding;
  }
  configureTiming() {
    let iconDuration = Math.max(
      HabbiconBubble.DEFAULT_VISIBLE_DURATION_MS,
      HabbiconBubble.FADE_IN_DURATION_MS + HabbiconBubble.FADE_OUT_DURATION_MS,
    );
    let backgroundDuration = Math.max(
      HabbiconBubble.BACKGROUND_VISIBLE_DURATION_MS,
      HabbiconBubble.FADE_IN_DURATION_MS + HabbiconBubble.BACKGROUND_FADE_OUT_DURATION_MS,
    );
    let playbackDuration = this._runtimeAsset != null ? this._runtimeAsset.playbackDurationMs | 0 : 0;
    let usePlaybackDuration = false;
    let iconEndTime = this._bubbleStartTime + (usePlaybackDuration ? playbackDuration : iconDuration);
    let fadeStartTime = usePlaybackDuration ? iconEndTime : iconEndTime - HabbiconBubble.FADE_OUT_DURATION_MS;
    this._iconEndTime = iconEndTime;
    this._backgroundEndTime = usePlaybackDuration
      ? fadeStartTime + HabbiconBubble.BACKGROUND_FADE_OUT_DURATION_MS
      : this._bubbleStartTime + backgroundDuration;
    this._backgroundFadeOutStartTime = usePlaybackDuration
      ? fadeStartTime
      : this._backgroundEndTime - HabbiconBubble.BACKGROUND_FADE_OUT_DURATION_MS;
    this._finishTime = Math.max(iconEndTime, this._backgroundEndTime);
    this._fadeStartTime = fadeStartTime;
  }
  resolveFrameIndex(elapsed) {
    let currentStep = this.getCurrentStep(elapsed);
    return this._runtimeAsset == null ||
      this._runtimeAsset.frames == null ||
      this._runtimeAsset.frames.length === 0 ||
      currentStep == null
      ? 0
      : Math.max(0, Math.min(currentStep.sourceFrame | 0, this._runtimeAsset.frames.length - 1));
  }
  getCurrentStep(elapsed) {
    if (this._runtimeAsset == null || !Array.isArray(this._runtimeAsset.steps) || this._runtimeAsset.steps.length === 0)
      return null;
    let steps = this._runtimeAsset.steps;
    if (steps.length === 1) return steps[0];
    let totalDuration = 0;
    for (let step of steps) totalDuration += Math.max(1, step.durationMs | 0);
    if (totalDuration <= 0) return steps[0];
    let position = elapsed;
    if (this._runtimeAsset.animated) position %= totalDuration;
    else if (position >= totalDuration) return steps[steps.length - 1];
    totalDuration = 0;
    for (let step of steps)
      if (((totalDuration += Math.max(1, step.durationMs | 0)), position < totalDuration)) return step;
    return steps[steps.length - 1];
  }
  getIntroOffsetY(elapsed) {
    let progress = Math.min(1, Math.max(0, elapsed / HabbiconBubble.INTRO_DURATION_MS));
    return Math.round((1 - progress) * HabbiconBubble.INTRO_START_OFFSET_Y);
  }
  resolveAlpha(time) {
    let fadeIn = Math.min(1, Math.max(0, (time - this._bubbleStartTime) / HabbiconBubble.FADE_IN_DURATION_MS));
    let fadeOut =
      time < this._fadeStartTime
        ? 1
        : 1 - Math.min(1, Math.max(0, (time - this._fadeStartTime) / HabbiconBubble.FADE_OUT_DURATION_MS));
    return this._iconEndTime > 0 && time >= this._iconEndTime ? 0 : Math.round(255 * Math.min(fadeIn, fadeOut));
  }
  resolveBackgroundAlpha(time) {
    let fadeIn = Math.min(1, Math.max(0, (time - this._bubbleStartTime) / HabbiconBubble.FADE_IN_DURATION_MS));
    let fadeOut =
      HabbiconBubble.BACKGROUND_FADE_OUT_DURATION_MS <= 0
        ? time < this._backgroundEndTime
          ? 1
          : 0
        : time < this._backgroundFadeOutStartTime
          ? 1
          : 1 -
            Math.min(
              1,
              Math.max(0, (time - this._backgroundFadeOutStartTime) / HabbiconBubble.BACKGROUND_FADE_OUT_DURATION_MS),
            );
    return Math.round(255 * Math.min(fadeIn, fadeOut));
  }
  resolveFrameAnchorCompensationX() {
    return this._bitmap_ == null
      ? 0
      : this._runtimeAsset == null
        ? this._bitmapHasPadding
          ? -HabbiconBubble.OUTLINE_AND_SHADOW_PADDING
          : 0
        : Math.round((this.resolveBaseDimension("baseWidth") - this._bitmap_.width) * 0.5);
  }
  resolveFrameAnchorCompensationY() {
    return this._bitmap_ == null
      ? 0
      : this._runtimeAsset == null
        ? this._bitmapHasPadding
          ? -HabbiconBubble.OUTLINE_AND_SHADOW_PADDING
          : 0
        : this.resolveBaseDimension("baseHeight") -
          this._bitmap_.height +
          (this._bitmapHasPadding ? HabbiconBubble.OUTLINE_AND_SHADOW_PADDING : 0);
  }
  resolveStackAwareFrameAnchorCompensationY() {
    return this._isPartOfStack ? 0 : this.resolveFrameAnchorCompensationY();
  }
  resolveBaseDimension(key) {
    let baseSize = this._runtimeAsset[key] | 0;
    return this._scale < 48 ? Math.max(1, Math.round(baseSize * 0.5)) : Math.max(1, baseSize);
  }
  createBitmap(size, color) {
    let bitmapData = new BitmapData(size, size, true, 0);
    let border = Math.trunc(Math.max(2, size / 8));
    let inset = Math.trunc(Math.max(1, size / 4));
    bitmapData.fillRect(bitmapData.rect, 0);
    bitmapData.fillRect(new FlashRectangle(border, border, size - border * 2, size - border * 2), 4278190080 | color);
    bitmapData.fillRect(new FlashRectangle(inset, inset, size - inset * 2, size - inset * 2), 4294967295);
    return bitmapData;
  }
  createOutlineBitmapCacheKey(isSmall) {
    let kind =
      this._runtimeAsset != null && Array.isArray(this._runtimeAsset.frames) && this._runtimeAsset.frames.length > 0
        ? this._runtimeAsset.animated
          ? "animated"
          : "runtime"
        : "preview";
    return this._habbiconId + ":" + kind + ":" + (isSmall ? "small" : "large") + ":" + this._frameIndex;
  }
  shouldMirrorHabbicon() {
    if (!this._mirrorResolved) {
      let habbiconFacingDirection = this._avatar?.habbiconFacingDirection ?? 0;
      let direction = HabbiconAssetManager.getDirection(this._habbiconId);
      this._shouldMirror = habbiconFacingDirection !== 0 && direction !== 0 && habbiconFacingDirection !== direction;
      this._mirrorResolved = true;
    }
    return this._shouldMirror;
  }
  composeBitmap(iconBitmap, outlineBitmap, shadowBitmap, reusableBitmap, sourceAlpha, backgroundAlpha) {
    let composed;
    if (
      reusableBitmap != null &&
      !this._bitmapIsShared &&
      reusableBitmap.width === shadowBitmap.width &&
      reusableBitmap.height === shadowBitmap.height
    ) {
      composed = reusableBitmap;
      composed.fillRect(composed.rect, 0);
    } else {
      composed = new BitmapData(shadowBitmap.width, shadowBitmap.height, true, 0);
    }
    HabbiconBubble.drawBitmapLayer(composed, shadowBitmap, 0, 0, backgroundAlpha);
    HabbiconBubble.drawBitmapLayer(
      composed,
      outlineBitmap,
      HabbiconBubble.BACKGROUND_SHADOW_PADDING,
      HabbiconBubble.BACKGROUND_SHADOW_PADDING,
      backgroundAlpha,
    );
    HabbiconBubble.drawBitmapLayer(
      composed,
      iconBitmap,
      HabbiconBubble.OUTLINE_AND_SHADOW_PADDING,
      HabbiconBubble.OUTLINE_AND_SHADOW_PADDING,
      sourceAlpha,
    );
    return composed;
  }
  static getOutlineBitmap(bitmapData, cacheKey) {
    return (this._outlineBitmapCache[cacheKey] ??= this.createOutlineBitmap(bitmapData));
  }
  static getMirroredBitmap(bitmapData, cacheKey) {
    return (this._mirroredBitmapCache[cacheKey] ??= this.createMirroredBitmap(bitmapData));
  }
  static createMirroredBitmap(bitmapData) {
    let mirrored = new BitmapData(bitmapData.width, bitmapData.height, true, 0);
    let flashMatrix = new FlashMatrix();
    flashMatrix.scale(-1, 1);
    flashMatrix.translate(bitmapData.width, 0);
    mirrored.draw(bitmapData, flashMatrix, null, null, null, false);
    return mirrored;
  }
  static createOutlineBitmap(bitmapData) {
    let outlined = new BitmapData(
      bitmapData.width + this.OUTLINE_THICKNESS * 2,
      bitmapData.height + this.OUTLINE_THICKNESS * 2,
      true,
      0,
    );
    let silhouette = new BitmapData(bitmapData.width, bitmapData.height, true, this.OUTLINE_COLOR);
    let flashPoint = new FlashPoint();
    silhouette.copyChannel(bitmapData, bitmapData.rect, flashPoint, BitmapDataChannel.ALPHA, BitmapDataChannel.ALPHA);
    for (let i = -this.OUTLINE_THICKNESS; i <= this.OUTLINE_THICKNESS; i++)
      for (let j = -this.OUTLINE_THICKNESS; j <= this.OUTLINE_THICKNESS; j++)
        if (!(j === 0 && i === 0)) {
          flashPoint.x = this.OUTLINE_THICKNESS + j;
          flashPoint.y = this.OUTLINE_THICKNESS + i;
          outlined.copyPixels(silhouette, silhouette.rect, flashPoint, null, null, true);
        }
    silhouette.dispose();
    return outlined;
  }
  static getBackgroundShadowBitmap(bitmapData, cacheKey) {
    return (this._backgroundShadowBitmapCache[cacheKey] ??= this.createBackgroundShadowBitmap(bitmapData));
  }
  static createBackgroundShadowBitmap(bitmapData) {
    let shadowBitmap = new BitmapData(
      bitmapData.width + this.BACKGROUND_SHADOW_PADDING * 2,
      bitmapData.height + this.BACKGROUND_SHADOW_PADDING * 2,
      true,
      0,
    );
    let shadowLayer = new BitmapData(shadowBitmap.width, shadowBitmap.height, true, 0);
    let alphaSource = new BitmapData(
      bitmapData.width,
      bitmapData.height,
      true,
      4278190080 | this.BACKGROUND_SHADOW_COLOR,
    );
    let blurFilter = new BlurFilter(
      this.BACKGROUND_SHADOW_BLUR,
      this.BACKGROUND_SHADOW_BLUR,
      this.BACKGROUND_SHADOW_BLUR_QUALITY,
    );
    let flashPoint = new FlashPoint(
      this.BACKGROUND_SHADOW_PADDING + this.BACKGROUND_SHADOW_OFFSET_X,
      this.BACKGROUND_SHADOW_PADDING + this.BACKGROUND_SHADOW_OFFSET_Y,
    );
    alphaSource.copyChannel(
      bitmapData,
      bitmapData.rect,
      new FlashPoint(),
      BitmapDataChannel.ALPHA,
      BitmapDataChannel.ALPHA,
    );
    shadowLayer.copyPixels(alphaSource, alphaSource.rect, flashPoint, null, null, true);
    shadowLayer.colorTransform(shadowLayer.rect, new ColorTransform(1, 1, 1, this.BACKGROUND_SHADOW_ALPHA));
    shadowBitmap.applyFilter(shadowLayer, shadowLayer.rect, new FlashPoint(), blurFilter);
    alphaSource.dispose();
    shadowLayer.dispose();
    return shadowBitmap;
  }
  static drawBitmapLayer(target, layer, x, y, alpha) {
    if (alpha <= 0) return;
    if (alpha >= 255) {
      target.copyPixels(layer, layer.rect, new FlashPoint(x, y), null, null, true);
      return;
    }
    let flashMatrix = new FlashMatrix();
    flashMatrix.translate(x, y);
    target.draw(layer, flashMatrix, new ColorTransform(1, 1, 1, alpha / 255));
  }
  seededColor(seed) {
    switch (seed % 6) {
      case 0:
        return 16371247;
      case 1:
        return 15964719;
      case 2:
        return 15695663;
      case 3:
        return 9358143;
      case 4:
        return 5095656;
      default:
        return 12813557;
    }
  }
};
