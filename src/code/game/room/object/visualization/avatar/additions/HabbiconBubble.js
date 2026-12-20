var HabbiconBubble = class HabbiconBubble {
  constructor(e, habbiconId, triggerSequence, avatar) {
    this._id = e;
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
    let r = !this._initialized;
    if (!roomObjectSprite) return;
    if (this._isFinished || (this._finishTime > 0 && getTimer() >= this._finishTime)) {
      this._isFinished = true;
      roomObjectSprite.alpha = 0;
      roomObjectSprite.visible = false;
      return;
    }
    this._scale = scale;
    if (r) {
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
    let a = getTimer() - this._bubbleStartTime;
    let s = scale < 48 ? 32 : 64;
    let o = scale < 48 ? HabbiconBubble.ROOM_SMALL_OFFSET_X : HabbiconBubble.ROOM_LARGE_OFFSET_X;
    let d = this._isPartOfStack
      ? 0
      : scale < 48
        ? HabbiconBubble.ROOM_SMALL_OFFSET_Y
        : HabbiconBubble.ROOM_LARGE_OFFSET_Y;
    if (!this._isPartOfStack && this._avatar.posture === "sit") {
      d += s / 2;
    } else {
      if (!this._isPartOfStack && this._avatar.posture === "lay") {
        d += s;
      }
    }
    roomObjectSprite.asset = this._bitmap_;
    roomObjectSprite.offsetX = o + this.resolveFrameAnchorCompensationX();
    roomObjectSprite.offsetY = d + this.getIntroOffsetY(a) + this.resolveStackAwareFrameAnchorCompensationY();
    roomObjectSprite.relativeDepth = this._relativeDepth;
    if (r) {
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
    let r = timer - this._bubbleStartTime;
    this._runtimeAsset = HabbiconAssetManager.getRuntimeAsset(this._habbiconId);
    if (this._runtimeAsset != null && !!this._runtimeAsset.animated !== this._assetIsAnimated) {
      this._assetIsAnimated = !!this._runtimeAsset.animated;
      this.configureTiming();
    }
    let a = this.resolveFrameIndex(r);
    let s = false;
    if (this._runtimeAsset != null && a !== this._frameIndex) {
      this._frameIndex = a;
      s = true;
    }
    let o = this.resolveAlpha(timer);
    let d = this.resolveBackgroundAlpha(timer);
    if (o !== this._lastComposedSourceAlpha || d !== this._lastComposedBackgroundAlpha) {
      s = true;
    }
    if (s) {
      this.applyFrame(this.resolveBitmap(this._scale, o, d));
    }
    if (this._bitmap_ != null) {
      roomObjectSprite.asset = this._bitmap_;
    }
    roomObjectSprite.relativeDepth = this._relativeDepth;
    let c = this._isPartOfStack
      ? 0
      : this._scale < 48
        ? HabbiconBubble.ROOM_SMALL_OFFSET_Y
        : HabbiconBubble.ROOM_LARGE_OFFSET_Y;
    if (!this._isPartOfStack && this._avatar.posture === "sit") {
      c += 32;
    } else {
      if (!this._isPartOfStack && this._avatar.posture === "lay") {
        c += 64;
      }
    }
    roomObjectSprite.offsetY = c + this.getIntroOffsetY(r) + this.resolveStackAwareFrameAnchorCompensationY();
    roomObjectSprite.offsetX =
      (this._scale < 48 ? HabbiconBubble.ROOM_SMALL_OFFSET_X : HabbiconBubble.ROOM_LARGE_OFFSET_X) +
      this.resolveFrameAnchorCompensationX();
    return timer >= this._finishTime
      ? ((this._isFinished = true), (roomObjectSprite.alpha = 0), (roomObjectSprite.visible = false), true)
      : (roomObjectSprite.alpha !== 255 && (roomObjectSprite.alpha = 255),
        (roomObjectSprite.visible = Math.max(o, d) > 0),
        true);
  }
  resolveBitmap(e, lastComposedSourceAlpha = -1, lastComposedBackgroundAlpha = -1) {
    let a;
    let s = e < 48 ? 20 : 40;
    let o = e < 48;
    if (lastComposedSourceAlpha < 0) {
      lastComposedSourceAlpha = this.resolveAlpha(getTimer());
    }
    if (lastComposedBackgroundAlpha < 0) {
      lastComposedBackgroundAlpha = this.resolveBackgroundAlpha(getTimer());
    }
    this._resolvedBitmapIsShared = false;
    this._resolvedBitmapHasPadding = false;
    this._resolvedBitmapSize = s;
    if (
      this._runtimeAsset != null &&
      Array.isArray(this._runtimeAsset.frames) &&
      this._runtimeAsset.frames.length > 0
    ) {
      let frames = this._runtimeAsset.frames;
      if (this._frameIndex < 0 || this._frameIndex >= frames.length) {
        this._frameIndex = 0;
      }
      a = o ? frames[this._frameIndex].smallBitmap : frames[this._frameIndex].bitmap;
    } else a = HabbiconAssetManager.getPreviewBitmap(this._habbiconId, o);
    if (a != null) {
      this._resolvedBitmapIsShared = false;
      this._resolvedBitmapHasPadding = true;
      this._resolvedBitmapSize =
        a.width + HabbiconBubble.OUTLINE_THICKNESS * 2 + HabbiconBubble.BACKGROUND_SHADOW_PADDING * 2;
      this._lastComposedSourceAlpha = lastComposedSourceAlpha;
      this._lastComposedBackgroundAlpha = lastComposedBackgroundAlpha;
      let d = this.createOutlineBitmapCacheKey(o);
      if (this.shouldMirrorHabbicon()) {
        d += ":mirrored";
        a = HabbiconBubble.getMirroredBitmap(a, d);
      }
      let outlineBitmap = HabbiconBubble.getOutlineBitmap(a, d);
      return this.composeBitmap(
        a,
        outlineBitmap,
        HabbiconBubble.getBackgroundShadowBitmap(outlineBitmap, d),
        this._bitmap_,
        lastComposedSourceAlpha,
        lastComposedBackgroundAlpha,
      );
    }
    return this._bitmap_ != null && !this._bitmapIsShared && this._bitmapSize === s
      ? this._bitmap_
      : this.createBitmap(s, this.seededColor(this._habbiconId * 37));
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
    let e = Math.max(
      HabbiconBubble.DEFAULT_VISIBLE_DURATION_MS,
      HabbiconBubble.FADE_IN_DURATION_MS + HabbiconBubble.FADE_OUT_DURATION_MS,
    );
    let t = Math.max(
      HabbiconBubble.BACKGROUND_VISIBLE_DURATION_MS,
      HabbiconBubble.FADE_IN_DURATION_MS + HabbiconBubble.BACKGROUND_FADE_OUT_DURATION_MS,
    );
    let r = this._runtimeAsset != null ? this._runtimeAsset.playbackDurationMs | 0 : 0;
    let a = false;
    let s = this._bubbleStartTime + (a ? r : e);
    let o = a ? s : s - HabbiconBubble.FADE_OUT_DURATION_MS;
    this._iconEndTime = s;
    this._backgroundEndTime = a ? o + HabbiconBubble.BACKGROUND_FADE_OUT_DURATION_MS : this._bubbleStartTime + t;
    this._backgroundFadeOutStartTime = a ? o : this._backgroundEndTime - HabbiconBubble.BACKGROUND_FADE_OUT_DURATION_MS;
    this._finishTime = Math.max(s, this._backgroundEndTime);
    this._fadeStartTime = o;
  }
  resolveFrameIndex(e) {
    let currentStep = this.getCurrentStep(e);
    return this._runtimeAsset == null ||
      this._runtimeAsset.frames == null ||
      this._runtimeAsset.frames.length === 0 ||
      currentStep == null
      ? 0
      : Math.max(0, Math.min(currentStep.sourceFrame | 0, this._runtimeAsset.frames.length - 1));
  }
  getCurrentStep(e) {
    if (this._runtimeAsset == null || !Array.isArray(this._runtimeAsset.steps) || this._runtimeAsset.steps.length === 0)
      return null;
    let steps = this._runtimeAsset.steps;
    if (steps.length === 1) return steps[0];
    let r = 0;
    for (let s of steps) r += Math.max(1, s.durationMs | 0);
    if (r <= 0) return steps[0];
    let a = e;
    if (this._runtimeAsset.animated) a %= r;
    else if (a >= r) return steps[steps.length - 1];
    r = 0;
    for (let s of steps) if (((r += Math.max(1, s.durationMs | 0)), a < r)) return s;
    return steps[steps.length - 1];
  }
  getIntroOffsetY(e) {
    let t = Math.min(1, Math.max(0, e / HabbiconBubble.INTRO_DURATION_MS));
    return Math.round((1 - t) * HabbiconBubble.INTRO_START_OFFSET_Y);
  }
  resolveAlpha(e) {
    let t = Math.min(1, Math.max(0, (e - this._bubbleStartTime) / HabbiconBubble.FADE_IN_DURATION_MS));
    let r =
      e < this._fadeStartTime
        ? 1
        : 1 - Math.min(1, Math.max(0, (e - this._fadeStartTime) / HabbiconBubble.FADE_OUT_DURATION_MS));
    return this._iconEndTime > 0 && e >= this._iconEndTime ? 0 : Math.round(255 * Math.min(t, r));
  }
  resolveBackgroundAlpha(e) {
    let t = Math.min(1, Math.max(0, (e - this._bubbleStartTime) / HabbiconBubble.FADE_IN_DURATION_MS));
    let r =
      HabbiconBubble.BACKGROUND_FADE_OUT_DURATION_MS <= 0
        ? e < this._backgroundEndTime
          ? 1
          : 0
        : e < this._backgroundFadeOutStartTime
          ? 1
          : 1 -
            Math.min(
              1,
              Math.max(0, (e - this._backgroundFadeOutStartTime) / HabbiconBubble.BACKGROUND_FADE_OUT_DURATION_MS),
            );
    return Math.round(255 * Math.min(t, r));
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
  resolveBaseDimension(e) {
    let t = this._runtimeAsset[e] | 0;
    return this._scale < 48 ? Math.max(1, Math.round(t * 0.5)) : Math.max(1, t);
  }
  createBitmap(e, t) {
    let bitmapData = new BitmapData(e, e, true, 0);
    let a = Math.trunc(Math.max(2, e / 8));
    let s = Math.trunc(Math.max(1, e / 4));
    bitmapData.fillRect(bitmapData.rect, 0);
    bitmapData.fillRect(new FlashRectangle(a, a, e - a * 2, e - a * 2), 4278190080 | t);
    bitmapData.fillRect(new FlashRectangle(s, s, e - s * 2, e - s * 2), 4294967295);
    return bitmapData;
  }
  createOutlineBitmapCacheKey(e) {
    let r =
      this._runtimeAsset != null && Array.isArray(this._runtimeAsset.frames) && this._runtimeAsset.frames.length > 0
        ? this._runtimeAsset.animated
          ? "animated"
          : "runtime"
        : "preview";
    return this._habbiconId + ":" + r + ":" + (e ? "small" : "large") + ":" + this._frameIndex;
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
  composeBitmap(e, t, r, a, s, o) {
    let d;
    if (a != null && !this._bitmapIsShared && a.width === r.width && a.height === r.height) {
      d = a;
      d.fillRect(d.rect, 0);
    } else {
      d = new BitmapData(r.width, r.height, true, 0);
    }
    HabbiconBubble.drawBitmapLayer(d, r, 0, 0, o);
    HabbiconBubble.drawBitmapLayer(
      d,
      t,
      HabbiconBubble.BACKGROUND_SHADOW_PADDING,
      HabbiconBubble.BACKGROUND_SHADOW_PADDING,
      o,
    );
    HabbiconBubble.drawBitmapLayer(
      d,
      e,
      HabbiconBubble.OUTLINE_AND_SHADOW_PADDING,
      HabbiconBubble.OUTLINE_AND_SHADOW_PADDING,
      s,
    );
    return d;
  }
  static getOutlineBitmap(bitmapData, t) {
    return (this._outlineBitmapCache[t] ??= this.createOutlineBitmap(bitmapData));
  }
  static getMirroredBitmap(bitmapData, t) {
    return (this._mirroredBitmapCache[t] ??= this.createMirroredBitmap(bitmapData));
  }
  static createMirroredBitmap(bitmapData) {
    let bitmapData2 = new BitmapData(bitmapData.width, bitmapData.height, true, 0);
    let flashMatrix = new FlashMatrix();
    flashMatrix.scale(-1, 1);
    flashMatrix.translate(bitmapData.width, 0);
    bitmapData2.draw(bitmapData, flashMatrix, null, null, null, false);
    return bitmapData2;
  }
  static createOutlineBitmap(bitmapData) {
    let bitmapData2 = new BitmapData(
      bitmapData.width + this.OUTLINE_THICKNESS * 2,
      bitmapData.height + this.OUTLINE_THICKNESS * 2,
      true,
      0,
    );
    let bitmapData3 = new BitmapData(bitmapData.width, bitmapData.height, true, this.OUTLINE_COLOR);
    let flashPoint = new FlashPoint();
    bitmapData3.copyChannel(bitmapData, bitmapData.rect, flashPoint, BitmapDataChannel.ALPHA, BitmapDataChannel.ALPHA);
    for (let i = -this.OUTLINE_THICKNESS; i <= this.OUTLINE_THICKNESS; i++)
      for (let j = -this.OUTLINE_THICKNESS; j <= this.OUTLINE_THICKNESS; j++)
        if (!(j === 0 && i === 0)) {
          flashPoint.x = this.OUTLINE_THICKNESS + j;
          flashPoint.y = this.OUTLINE_THICKNESS + i;
          bitmapData2.copyPixels(bitmapData3, bitmapData3.rect, flashPoint, null, null, true);
        }
    bitmapData3.dispose();
    return bitmapData2;
  }
  static getBackgroundShadowBitmap(bitmapData, t) {
    return (this._backgroundShadowBitmapCache[t] ??= this.createBackgroundShadowBitmap(bitmapData));
  }
  static createBackgroundShadowBitmap(bitmapData) {
    let bitmapData2 = new BitmapData(
      bitmapData.width + this.BACKGROUND_SHADOW_PADDING * 2,
      bitmapData.height + this.BACKGROUND_SHADOW_PADDING * 2,
      true,
      0,
    );
    let bitmapData3 = new BitmapData(bitmapData2.width, bitmapData2.height, true, 0);
    let a = new BitmapData(bitmapData.width, bitmapData.height, true, 4278190080 | this.BACKGROUND_SHADOW_COLOR);
    let blurFilter = new BlurFilter(
      this.BACKGROUND_SHADOW_BLUR,
      this.BACKGROUND_SHADOW_BLUR,
      this.BACKGROUND_SHADOW_BLUR_QUALITY,
    );
    let flashPoint = new FlashPoint(
      this.BACKGROUND_SHADOW_PADDING + this.BACKGROUND_SHADOW_OFFSET_X,
      this.BACKGROUND_SHADOW_PADDING + this.BACKGROUND_SHADOW_OFFSET_Y,
    );
    a.copyChannel(bitmapData, bitmapData.rect, new FlashPoint(), BitmapDataChannel.ALPHA, BitmapDataChannel.ALPHA);
    bitmapData3.copyPixels(a, a.rect, flashPoint, null, null, true);
    bitmapData3.colorTransform(bitmapData3.rect, new ColorTransform(1, 1, 1, this.BACKGROUND_SHADOW_ALPHA));
    bitmapData2.applyFilter(bitmapData3, bitmapData3.rect, new FlashPoint(), blurFilter);
    a.dispose();
    bitmapData3.dispose();
    return bitmapData2;
  }
  static drawBitmapLayer(e, t, r, a, s) {
    if (s <= 0) return;
    if (s >= 255) {
      e.copyPixels(t, t.rect, new FlashPoint(r, a), null, null, true);
      return;
    }
    let flashMatrix = new FlashMatrix();
    flashMatrix.translate(r, a);
    e.draw(t, flashMatrix, new ColorTransform(1, 1, 1, s / 255));
  }
  seededColor(e) {
    switch (e % 6) {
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
