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
  set alphaTolerance(e) {
    this._spriteAlphaTolerance = e;
  }
  get tag() {
    return this._tag;
  }
  set tag(e) {
    this._tag = e;
  }
  get identifier() {
    return this._identifier;
  }
  set identifier(e) {
    this._identifier = e;
  }
  get varyingDepth() {
    return this._varyingDepth;
  }
  set varyingDepth(e) {
    this._varyingDepth = e;
  }
  get clickHandling() {
    return this._clickHandling;
  }
  set clickHandling(e) {
    this._clickHandling = e;
  }
  get skipMouseHandling() {
    return this._skipMouseHandling;
  }
  set skipMouseHandling(e) {
    this._skipMouseHandling = e;
  }
  get offsetRefX() {
    return this._offsetRefX;
  }
  set offsetRefX(e) {
    this._offsetRefX = e;
  }
  get offsetRefY() {
    return this._offsetRefY;
  }
  set offsetRefY(e) {
    this._offsetRefY = e;
  }
  get nativeTexture() {
    return this._nativeTexture;
  }
  set nativeTexture(e) {
    if (e !== this._nativeTexture) {
      if (this._nativeTexture != null) {
        removeDestroyCallback(this._nativeTexture, this.onNativeTextureDestroyed);
      }
      this._nativeTexture = e;
      if (e != null) {
        this._width = Math.max(0, Math.round(e.orig?.width ?? e.width));
        this._height = Math.max(0, Math.round(e.orig?.height ?? e.height));
        addDestroyCallback(e, this.onNativeTextureDestroyed);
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
  set roomColor(e) {
    if (e !== this._spriteRoomColor) {
      this._spriteRoomColor = e;
      this.applySpriteTint();
    }
  }
  set bitmapData(e) {
    if (e !== super.bitmapData) {
      if (this._bitmapData != null) {
        this._bitmapData.dispose();
        this._bitmapData = null;
      }
      if (e != null) {
        this._width = e.width;
        this._height = e.height;
        let t = e instanceof ExtendedBitmapData ? e : null;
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
      super.bitmapData = e;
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
  needsUpdate(e, t) {
    return e !== this._updateID1 || t !== this._updateID2
      ? ((this._updateID1 = e), (this._updateID2 = t), true)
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
    for (let l = d; l <= f; l++) for (let b = o; b <= c; b++) if (this.hitTest(b, l, true)) return true;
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
    let a = this._nativeTexture;
    if (a == null || this._spriteAlphaTolerance > 255) return false;
    let s = this.getPixiContainer();
    let o = a.source;
    let d = a;
    if (o == null) return false;
    e = Math.trunc(e / Math.abs(s.scale.x));
    t = Math.trunc(t / Math.abs(s.scale.y));
    let c = e;
    let f = t;
    if (s.scale.x < 0) {
      if (e < -this._width || e >= 0) return false;
      c = -e - 1;
    } else if (e < 0 || e >= this._width) return false;
    if (s.scale.y < 0) {
      if (t < -this._height || t >= 0) return false;
      f = -t - 1;
    } else if (t < 0 || t >= this._height) return false;
    if (this._spriteAlphaTolerance < 0)
      return a.trim != null
        ? c >= a.trim.x && f >= a.trim.y && c < a.trim.x + a.frame.width && f < a.trim.y + a.frame.height
        : true;
    if (!r && d.hitMask == null && o.hitMask == null) return true;
    if (d.hitMask == null && o.hitMask == null && !ExtendedSprite.resolveTextureHitMask(a)) return false;
    let l = o.hitMask;
    if (l != null) {
      if (
        a.trim != null &&
        (c < a.trim.x || f < a.trim.y || c >= a.trim.x + a.frame.width || f >= a.trim.y + a.frame.height)
      )
        return false;
      let k = a.frame.x + (a.trim != null ? c - a.trim.x : c);
      let S = a.frame.y + (a.trim != null ? f - a.trim.y : f);
      let G = o.resolution ?? 1;
      let z = Math.max(1, Math.round((o.width ?? a.width) * G));
      let Y = Math.max(1, Math.round((o.height ?? a.height) * G));
      let X = Math.round(k * G);
      let ee = Math.round(S * G);
      if (X < 0 || ee < 0 || X >= z || ee >= Y) return false;
      let te = X + ee * z;
      let oe = te % 32;
      let He = (te / 32) | 0;
      return (l[He] & (1 << oe)) !== 0;
    }
    let b = d.hitMask;
    if (b == null) return false;
    let _ = c;
    let u = f;
    if (a.trim != null) {
      if (c < a.trim.x || f < a.trim.y || c >= a.trim.x + a.frame.width || f >= a.trim.y + a.frame.height) return false;
      _ -= a.trim.x;
      u -= a.trim.y;
    }
    let p = o.resolution ?? 1;
    let m = Math.max(1, Math.round(a.frame.width * p));
    let v = Math.max(1, Math.round(a.frame.height * p));
    let w = Math.round(_ * p);
    let I = Math.round(u * p);
    if (w < 0 || I < 0 || w >= m || I >= v) return false;
    let C = w + I * m;
    let E = C % 32;
    let R = (C / 32) | 0;
    return (b[R] & (1 << E)) !== 0;
  }
  static resolveTextureHitMask(e) {
    let t = e.source;
    let r = e;
    if (t == null) return false;
    let a = t._alphaHitMaskProvider ?? null;
    if (a != null) {
      try {
        t.hitMask = a() ?? void 0;
      } catch {
        t.hitMask = void 0;
      }
      if (t.hitMask != null) return true;
    }
    let s = r._alphaHitMaskProvider ?? null;
    if (s != null) {
      try {
        let o = s() ?? void 0;
        r.hitMask = o;
      } catch {
        r.hitMask = void 0;
      }
      if (r.hitMask != null) return true;
    }
    return false;
  }
  syncSpriteTexture() {
    let e = this.getPixiContainer();
    if (this._nativeTexture != null) {
      e.texture = this._nativeTexture;
      this.applyTextureScaleMode();
      this.applySpriteTint();
      return;
    }
    if (this.bitmapData != null) {
      e.texture = this.bitmapData.texture;
      this.applyTextureScaleMode();
      this.applySpriteTint();
      return;
    }
    let t = e.texture?.constructor?.EMPTY ?? null;
    if (t != null) {
      e.texture = t;
    }
  }
  applyTextureScaleMode() {
    setTextureScaleMode(this._nativeTexture ?? this.bitmapData?.texture ?? null, this.smoothing ? "linear" : "nearest");
  }
  applySpriteTint() {
    let e = this.getPixiContainer();
    if (e.tint !== void 0) {
      let t = this._tintColor;
      let r = this._spriteRoomColor;
      e.tint =
        r === 16777215
          ? t
          : (Math.round((((t >> 16) & 255) * ((r >> 16) & 255)) / 255) << 16) |
            (Math.round((((t >> 8) & 255) * ((r >> 8) & 255)) / 255) << 8) |
            Math.round(((t & 255) * (r & 255)) / 255);
    }
  }
};
