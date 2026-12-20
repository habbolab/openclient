var ExtendedSprite = class ExtendedSprite extends Bitmap {
  static {
    __name(this, "ExtendedSprite");
  }
  _spriteAlphaTolerance = 128;
  _tag = "";
  _identifier = "";
  _clickHandling = false;
  _skipMouseHandling = false;
  _varyingDepth = false;
  _bitmapData = null;
  _nativeTexture = null;
  onNativeTextureDestroyed = __name(() => {
    this.nativeTexture = null;
  }, "onNativeTextureDestroyed");
  _tintColor = 16777215;
  _spriteRoomColor = 16777215;
  _width = 0;
  _height = 0;
  _updateID1 = -1;
  _updateID2 = -1;
  _offsetRefX = 0;
  _offsetRefY = 0;
  get alphaTolerance() {
    return this._spriteAlphaTolerance;
  }
  set alphaTolerance(spriteAlphaTolerance) {
    this._spriteAlphaTolerance = spriteAlphaTolerance;
  }
  get tag() {
    return this._tag;
  }
  set tag(tag) {
    this._tag = tag;
  }
  get identifier() {
    return this._identifier;
  }
  set identifier(identifier) {
    this._identifier = identifier;
  }
  get varyingDepth() {
    return this._varyingDepth;
  }
  set varyingDepth(varyingDepth) {
    this._varyingDepth = varyingDepth;
  }
  get clickHandling() {
    return this._clickHandling;
  }
  set clickHandling(clickHandling) {
    this._clickHandling = clickHandling;
  }
  get skipMouseHandling() {
    return this._skipMouseHandling;
  }
  set skipMouseHandling(skipMouseHandling) {
    this._skipMouseHandling = skipMouseHandling;
  }
  get offsetRefX() {
    return this._offsetRefX;
  }
  set offsetRefX(offsetRefX) {
    this._offsetRefX = offsetRefX;
  }
  get offsetRefY() {
    return this._offsetRefY;
  }
  set offsetRefY(offsetRefY) {
    this._offsetRefY = offsetRefY;
  }
  get nativeTexture() {
    return this._nativeTexture;
  }
  set nativeTexture(nativeTexture) {
    if (nativeTexture !== this._nativeTexture) {
      if (this._nativeTexture != null) {
        removeDestroyCallback(this._nativeTexture, this.onNativeTextureDestroyed);
      }
      this._nativeTexture = nativeTexture;
      if (nativeTexture != null) {
        this._width = Math.max(0, Math.round(nativeTexture.orig?.width ?? nativeTexture.width));
        this._height = Math.max(0, Math.round(nativeTexture.orig?.height ?? nativeTexture.height));
        addDestroyCallback(nativeTexture, this.onNativeTextureDestroyed);
      } else {
        if (this.bitmapData == null) {
          this._width = 0;
          this._height = 0;
          this._updateID1 = -1;
          this._updateID2 = -1;
        }
      }
      this.syncSpriteTexture();
    }
  }
  get tintColor() {
    return this._tintColor;
  }
  set tintColor(e) {
    let t = e & 16777215;
    if (t !== this._tintColor) {
      this._tintColor = t;
      this.applySpriteTint();
    }
  }
  set roomColor(spriteRoomColor) {
    if (spriteRoomColor !== this._spriteRoomColor) {
      this._spriteRoomColor = spriteRoomColor;
      this.applySpriteTint();
    }
  }
  set bitmapData(bitmapData) {
    if (bitmapData !== super.bitmapData) {
      if (this._bitmapData != null) {
        this._bitmapData.dispose();
        this._bitmapData = null;
      }
      if (bitmapData != null) {
        this._width = bitmapData.width;
        this._height = bitmapData.height;
        let t = bitmapData instanceof ExtendedBitmapData ? bitmapData : null;
        if (t != null) {
          t.addReference();
          this._bitmapData = t;
        }
      } else {
        this._width = 0;
        this._height = 0;
        this._updateID1 = -1;
        this._updateID2 = -1;
      }
      super.bitmapData = bitmapData;
      if (this._nativeTexture != null) {
        this.syncSpriteTexture();
      }
    }
  }
  get bitmapData() {
    return super.bitmapData;
  }
  dispose() {
    if (this._bitmapData != null) {
      this._bitmapData.dispose();
      this._bitmapData = null;
    }
    this.nativeTexture = null;
    this.bitmapData = null;
  }
  needsUpdate(updateID1, updateID2) {
    return updateID1 !== this._updateID1 || updateID2 !== this._updateID2
      ? ((this._updateID1 = updateID1), (this._updateID2 = updateID2), true)
      : this._bitmapData?.disposed === true;
  }
  hitTestPoint(e, t, r = false) {
    return this.hitTest(e, t, true);
  }
  hitTestWithTolerance(e, t, r) {
    if (r === 0) return this.hitTest(e, t, true);
    if (this.hitTest(e, t, true)) return true;
    let a = this._width * this.scaleX;
    let s = this._height * this.scaleY;
    let o = Math.ceil(Math.max(e - r, Math.min(a, 0)));
    let d = Math.ceil(Math.max(t - r, Math.min(s, 0)));
    let c = Math.floor(Math.min(e + r, Math.max(a, 0)));
    let f = Math.floor(Math.min(t + r, Math.max(s, 0)));
    for (let i = d; i <= f; i++) for (let j = o; j <= c; j++) if (this.hitTest(j, i, true)) return true;
    return false;
  }
  hitTest(e, t, r = true) {
    if (this._nativeTexture != null) return this.hitTestNativeTexture(e, t, r);
    if (this._spriteAlphaTolerance > 255 || this.bitmapData == null) return this.hitTestNativeTexture(e, t, r);
    e = Math.trunc(e / Math.abs(this.scaleX));
    t = Math.trunc(t / Math.abs(this.scaleY));
    if (e < 0 || t < 0 || e >= this._width || t >= this._height) return false;
    try {
      return (this.bitmapData.getPixel32(e, t) >> 24) >>> 0 > this._spriteAlphaTolerance;
    } catch {
      return false;
    }
  }
  hitTestNativeTexture(e, t, r) {
    let nativeTexture = this._nativeTexture;
    if (nativeTexture == null || this._spriteAlphaTolerance > 255) return false;
    let pixiContainer = this.getPixiContainer();
    let source = nativeTexture.source;
    let d = nativeTexture;
    if (source == null) return false;
    e = Math.trunc(e / Math.abs(pixiContainer.scale.x));
    t = Math.trunc(t / Math.abs(pixiContainer.scale.y));
    let c = e;
    let f = t;
    if (pixiContainer.scale.x < 0) {
      if (e < -this._width || e >= 0) return false;
      c = -e - 1;
    } else if (e < 0 || e >= this._width) return false;
    if (pixiContainer.scale.y < 0) {
      if (t < -this._height || t >= 0) return false;
      f = -t - 1;
    } else if (t < 0 || t >= this._height) return false;
    if (this._spriteAlphaTolerance < 0)
      return nativeTexture.trim != null
        ? c >= nativeTexture.trim.x &&
            f >= nativeTexture.trim.y &&
            c < nativeTexture.trim.x + nativeTexture.frame.width &&
            f < nativeTexture.trim.y + nativeTexture.frame.height
        : true;
    if (!r && d.hitMask == null && source.hitMask == null) return true;
    if (d.hitMask == null && source.hitMask == null && !ExtendedSprite.resolveTextureHitMask(nativeTexture))
      return false;
    let hitMask = source.hitMask;
    if (hitMask != null) {
      if (
        nativeTexture.trim != null &&
        (c < nativeTexture.trim.x ||
          f < nativeTexture.trim.y ||
          c >= nativeTexture.trim.x + nativeTexture.frame.width ||
          f >= nativeTexture.trim.y + nativeTexture.frame.height)
      )
        return false;
      let k = nativeTexture.frame.x + (nativeTexture.trim != null ? c - nativeTexture.trim.x : c);
      let S = nativeTexture.frame.y + (nativeTexture.trim != null ? f - nativeTexture.trim.y : f);
      let resolution = source.resolution ?? 1;
      let z = Math.max(1, Math.round((source.width ?? nativeTexture.width) * resolution));
      let X = Math.max(1, Math.round((source.height ?? nativeTexture.height) * resolution));
      let Y = Math.round(k * resolution);
      let te = Math.round(S * resolution);
      if (Y < 0 || te < 0 || Y >= z || te >= X) return false;
      let J = Y + te * z;
      let ce = J % 32;
      let Ue = (J / 32) | 0;
      return (hitMask[Ue] & (1 << ce)) !== 0;
    }
    let hitMask2 = d.hitMask;
    if (hitMask2 == null) return false;
    let _ = c;
    let u = f;
    if (nativeTexture.trim != null) {
      if (
        c < nativeTexture.trim.x ||
        f < nativeTexture.trim.y ||
        c >= nativeTexture.trim.x + nativeTexture.frame.width ||
        f >= nativeTexture.trim.y + nativeTexture.frame.height
      )
        return false;
      _ -= nativeTexture.trim.x;
      u -= nativeTexture.trim.y;
    }
    let resolution = source.resolution ?? 1;
    let m = Math.max(1, Math.round(nativeTexture.frame.width * resolution));
    let v = Math.max(1, Math.round(nativeTexture.frame.height * resolution));
    let w = Math.round(_ * resolution);
    let I = Math.round(u * resolution);
    if (w < 0 || I < 0 || w >= m || I >= v) return false;
    let C = w + I * m;
    let W = C % 32;
    let T = (C / 32) | 0;
    return (hitMask2[T] & (1 << W)) !== 0;
  }
  static resolveTextureHitMask(e) {
    let source = e.source;
    let r = e;
    if (source == null) return false;
    let alphaHitMaskProvider = source._alphaHitMaskProvider ?? null;
    if (alphaHitMaskProvider != null) {
      try {
        source.hitMask = alphaHitMaskProvider() ?? void 0;
      } catch {
        source.hitMask = void 0;
      }
      if (source.hitMask != null) return true;
    }
    let alphaHitMaskProvider2 = r._alphaHitMaskProvider ?? null;
    if (alphaHitMaskProvider2 != null) {
      try {
        let o = alphaHitMaskProvider2() ?? void 0;
        r.hitMask = o;
      } catch {
        r.hitMask = void 0;
      }
      if (r.hitMask != null) return true;
    }
    return false;
  }
  syncSpriteTexture() {
    let pixiContainer = this.getPixiContainer();
    if (this._nativeTexture != null) {
      pixiContainer.texture = this._nativeTexture;
      this.applyTextureScaleMode();
      this.applySpriteTint();
      return;
    }
    if (this.bitmapData != null) {
      pixiContainer.texture = this.bitmapData.texture;
      this.applyTextureScaleMode();
      this.applySpriteTint();
      return;
    }
    let EMPTY = pixiContainer.texture?.constructor?.EMPTY ?? null;
    if (EMPTY != null) {
      pixiContainer.texture = EMPTY;
    }
  }
  applyTextureScaleMode() {
    setTextureScaleMode(this._nativeTexture ?? this.bitmapData?.texture ?? null, this.smoothing ? "linear" : "nearest");
  }
  applySpriteTint() {
    let pixiContainer = this.getPixiContainer();
    if (pixiContainer.tint !== void 0) {
      let tintColor = this._tintColor;
      let spriteRoomColor = this._spriteRoomColor;
      pixiContainer.tint =
        spriteRoomColor === 16777215
          ? tintColor
          : (Math.round((((tintColor >> 16) & 255) * ((spriteRoomColor >> 16) & 255)) / 255) << 16) |
            (Math.round((((tintColor >> 8) & 255) * ((spriteRoomColor >> 8) & 255)) / 255) << 8) |
            Math.round(((tintColor & 255) * (spriteRoomColor & 255)) / 255);
    }
  }
};
