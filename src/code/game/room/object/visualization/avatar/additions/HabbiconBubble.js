var HabbiconBubble = class HabbiconBubble {
  constructor(e, t, r, a) {
    this._id = e;
    this._habbiconId = t;
    this._triggerSequence = r;
    this._avatar = a;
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
  set relativeDepth(e) {
    this._relativeDepth = e;
  }
  get isPartOfStack() {
    return this._isPartOfStack;
  }
  set isPartOfStack(e) {
    this._isPartOfStack = e;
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
  update(e, t) {
    let r = !this._initialized;
    if (!e) return;
    if (this._isFinished || (this._finishTime > 0 && getTimer() >= this._finishTime)) {
      this._isFinished = true;
      e.alpha = 0;
      e.visible = false;
      return;
    }
    this._scale = t;
    if (r) {
      this._runtimeAsset = HabbiconAssetManager.getRuntimeAsset(this._habbiconId);
      this._assetIsAnimated = this._runtimeAsset != null && !!this._runtimeAsset.animated;
      this._bubbleStartTime = getTimer();
      this._frameIndex = this.resolveFrameIndex(0);
      this.configureTiming();
      this.applyFrame(
        this.resolveBitmap(
          t,
          this.resolveAlpha(this._bubbleStartTime),
          this.resolveBackgroundAlpha(this._bubbleStartTime),
        ),
      );
      this._initialized = true;
    }
    let a = getTimer() - this._bubbleStartTime;
    let s = t < 48 ? 32 : 64;
    let o = t < 48 ? HabbiconBubble.ROOM_SMALL_OFFSET_X : HabbiconBubble.ROOM_LARGE_OFFSET_X;
    let d = this._isPartOfStack ? 0 : t < 48 ? HabbiconBubble.ROOM_SMALL_OFFSET_Y : HabbiconBubble.ROOM_LARGE_OFFSET_Y;
    if (!this._isPartOfStack && this._avatar.posture === "sit") {
      d += s / 2;
    } else {
      if (!this._isPartOfStack && this._avatar.posture === "lay") {
        d += s;
      }
    }
    e.asset = this._bitmap_;
    e.offsetX = o + this.resolveFrameAnchorCompensationX();
    e.offsetY = d + this.getIntroOffsetY(a) + this.resolveStackAwareFrameAnchorCompensationY();
    e.relativeDepth = this._relativeDepth;
    if (r) {
      e.visible = true;
      e.alpha = 255;
      this._cachedSpriteOffset = 0;
      this._hasCachedSpriteState = false;
      this._cachedSpriteAlpha = 0;
    }
  }
  animate(e) {
    if (!e) return false;
    let t = getTimer();
    let r = t - this._bubbleStartTime;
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
    let o = this.resolveAlpha(t);
    let d = this.resolveBackgroundAlpha(t);
    if (o !== this._lastComposedSourceAlpha || d !== this._lastComposedBackgroundAlpha) {
      s = true;
    }
    if (s) {
      this.applyFrame(this.resolveBitmap(this._scale, o, d));
    }
    if (this._bitmap_ != null) {
      e.asset = this._bitmap_;
    }
    e.relativeDepth = this._relativeDepth;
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
    e.offsetY = c + this.getIntroOffsetY(r) + this.resolveStackAwareFrameAnchorCompensationY();
    e.offsetX =
      (this._scale < 48 ? HabbiconBubble.ROOM_SMALL_OFFSET_X : HabbiconBubble.ROOM_LARGE_OFFSET_X) +
      this.resolveFrameAnchorCompensationX();
    return t >= this._finishTime
      ? ((this._isFinished = true), (e.alpha = 0), (e.visible = false), true)
      : (e.alpha !== 255 && (e.alpha = 255), (e.visible = Math.max(o, d) > 0), true);
  }
  resolveBitmap(e, t = -1, r = -1) {
    let a;
    let s = e < 48 ? 20 : 40;
    let o = e < 48;
    if (t < 0) {
      t = this.resolveAlpha(getTimer());
    }
    if (r < 0) {
      r = this.resolveBackgroundAlpha(getTimer());
    }
    this._resolvedBitmapIsShared = false;
    this._resolvedBitmapHasPadding = false;
    this._resolvedBitmapSize = s;
    if (
      this._runtimeAsset != null &&
      Array.isArray(this._runtimeAsset.frames) &&
      this._runtimeAsset.frames.length > 0
    ) {
      let d = this._runtimeAsset.frames;
      if (this._frameIndex < 0 || this._frameIndex >= d.length) {
        this._frameIndex = 0;
      }
      a = o ? d[this._frameIndex].smallBitmap : d[this._frameIndex].bitmap;
    } else a = HabbiconAssetManager.getPreviewBitmap(this._habbiconId, o);
    if (a != null) {
      this._resolvedBitmapIsShared = false;
      this._resolvedBitmapHasPadding = true;
      this._resolvedBitmapSize =
        a.width + HabbiconBubble.OUTLINE_THICKNESS * 2 + HabbiconBubble.BACKGROUND_SHADOW_PADDING * 2;
      this._lastComposedSourceAlpha = t;
      this._lastComposedBackgroundAlpha = r;
      let d = this.createOutlineBitmapCacheKey(o);
      if (this.shouldMirrorHabbicon()) {
        d += ":mirrored";
        a = HabbiconBubble.getMirroredBitmap(a, d);
      }
      let c = HabbiconBubble.getOutlineBitmap(a, d);
      return this.composeBitmap(a, c, HabbiconBubble.getBackgroundShadowBitmap(c, d), this._bitmap_, t, r);
    }
    return this._bitmap_ != null && !this._bitmapIsShared && this._bitmapSize === s
      ? this._bitmap_
      : this.createBitmap(s, this.seededColor(this._habbiconId * 37));
  }
  applyFrame(e) {
    this.setBitmap(e, this._resolvedBitmapIsShared, this._resolvedBitmapSize, this._resolvedBitmapHasPadding);
  }
  setBitmap(e, t, r, a) {
    if (this._bitmap_ === e) {
      this._bitmapIsShared = t;
      this._bitmapSize = r;
      this._bitmapHasPadding = a;
      return;
    }
    if (this._bitmap_ != null && !this._bitmapIsShared) {
      this._bitmap_.dispose();
    }
    this._bitmap_ = e;
    this._bitmapIsShared = t;
    this._bitmapSize = r;
    this._bitmapHasPadding = a;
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
    let t = this.getCurrentStep(e);
    return this._runtimeAsset == null ||
      this._runtimeAsset.frames == null ||
      this._runtimeAsset.frames.length === 0 ||
      t == null
      ? 0
      : Math.max(0, Math.min(t.sourceFrame | 0, this._runtimeAsset.frames.length - 1));
  }
  getCurrentStep(e) {
    if (this._runtimeAsset == null || !Array.isArray(this._runtimeAsset.steps) || this._runtimeAsset.steps.length === 0)
      return null;
    let t = this._runtimeAsset.steps;
    if (t.length === 1) return t[0];
    let r = 0;
    for (let s of t) r += Math.max(1, s.durationMs | 0);
    if (r <= 0) return t[0];
    let a = e;
    if (this._runtimeAsset.animated) a %= r;
    else if (a >= r) return t[t.length - 1];
    r = 0;
    for (let s of t) if (((r += Math.max(1, s.durationMs | 0)), a < r)) return s;
    return t[t.length - 1];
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
    let r = new BitmapData(e, e, true, 0);
    let a = Math.trunc(Math.max(2, e / 8));
    let s = Math.trunc(Math.max(1, e / 4));
    r.fillRect(r.rect, 0);
    r.fillRect(new FlashRectangle(a, a, e - a * 2, e - a * 2), 4278190080 | t);
    r.fillRect(new FlashRectangle(s, s, e - s * 2, e - s * 2), 4294967295);
    return r;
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
      let e = this._avatar?.habbiconFacingDirection ?? 0;
      let t = HabbiconAssetManager.getDirection(this._habbiconId);
      this._shouldMirror = e !== 0 && t !== 0 && e !== t;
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
  static getOutlineBitmap(e, t) {
    return (this._outlineBitmapCache[t] ??= this.createOutlineBitmap(e));
  }
  static getMirroredBitmap(e, t) {
    return (this._mirroredBitmapCache[t] ??= this.createMirroredBitmap(e));
  }
  static createMirroredBitmap(e) {
    let t = new BitmapData(e.width, e.height, true, 0);
    let r = new FlashMatrix();
    r.scale(-1, 1);
    r.translate(e.width, 0);
    t.draw(e, r, null, null, null, false);
    return t;
  }
  static createOutlineBitmap(e) {
    let t = new BitmapData(e.width + this.OUTLINE_THICKNESS * 2, e.height + this.OUTLINE_THICKNESS * 2, true, 0);
    let r = new BitmapData(e.width, e.height, true, this.OUTLINE_COLOR);
    let a = new FlashPoint();
    r.copyChannel(e, e.rect, a, BitmapDataChannel.ALPHA, BitmapDataChannel.ALPHA);
    for (let s = -this.OUTLINE_THICKNESS; s <= this.OUTLINE_THICKNESS; s++)
      for (let o = -this.OUTLINE_THICKNESS; o <= this.OUTLINE_THICKNESS; o++)
        if (!(o === 0 && s === 0)) {
          a.x = this.OUTLINE_THICKNESS + o;
          a.y = this.OUTLINE_THICKNESS + s;
          t.copyPixels(r, r.rect, a, null, null, true);
        }
    r.dispose();
    return t;
  }
  static getBackgroundShadowBitmap(e, t) {
    return (this._backgroundShadowBitmapCache[t] ??= this.createBackgroundShadowBitmap(e));
  }
  static createBackgroundShadowBitmap(e) {
    let t = new BitmapData(
      e.width + this.BACKGROUND_SHADOW_PADDING * 2,
      e.height + this.BACKGROUND_SHADOW_PADDING * 2,
      true,
      0,
    );
    let r = new BitmapData(t.width, t.height, true, 0);
    let a = new BitmapData(e.width, e.height, true, 4278190080 | this.BACKGROUND_SHADOW_COLOR);
    let s = new BlurFilter(
      this.BACKGROUND_SHADOW_BLUR,
      this.BACKGROUND_SHADOW_BLUR,
      this.BACKGROUND_SHADOW_BLUR_QUALITY,
    );
    let o = new FlashPoint(
      this.BACKGROUND_SHADOW_PADDING + this.BACKGROUND_SHADOW_OFFSET_X,
      this.BACKGROUND_SHADOW_PADDING + this.BACKGROUND_SHADOW_OFFSET_Y,
    );
    a.copyChannel(e, e.rect, new FlashPoint(), BitmapDataChannel.ALPHA, BitmapDataChannel.ALPHA);
    r.copyPixels(a, a.rect, o, null, null, true);
    r.colorTransform(r.rect, new ColorTransform(1, 1, 1, this.BACKGROUND_SHADOW_ALPHA));
    t.applyFilter(r, r.rect, new FlashPoint(), s);
    a.dispose();
    r.dispose();
    return t;
  }
  static drawBitmapLayer(e, t, r, a, s) {
    if (s <= 0) return;
    if (s >= 255) {
      e.copyPixels(t, t.rect, new FlashPoint(r, a), null, null, true);
      return;
    }
    let o = new FlashMatrix();
    o.translate(r, a);
    e.draw(t, o, new ColorTransform(1, 1, 1, s / 255));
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
