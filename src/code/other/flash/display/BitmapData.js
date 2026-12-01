var BITMAP_DATA_BRAND = Symbol.for("habbo.flash.BitmapData");
var IS_LITTLE_ENDIAN = new Uint8Array(new Uint32Array([16909060]).buffer)[0] === 4;
var BitmapData = class BitmapData {
  static {
    __name(this, "BitmapData");
  }
  static DEFAULT_QUALITY = 2;
  static EMPTY_PIXELS = new Uint32Array(0);
  static fromRgbaBytes(e, r, t) {
    let i = BitmapData.createUninitialized(e, r, true);
    i.writeRgbaBytes(t);
    return i;
  }
  static fromNativePixels(e, r, t, i = true) {
    let s = BitmapData.createUninitialized(e, r, i);
    s.writeNativePixels(t);
    return s;
  }
  static fromTexture(e) {
    let r = extractTextureCanvas(e);
    let t = r == null ? null : getCanvasContext2d(r);
    if (r == null || t == null) throw new Error("BitmapData texture extraction requires a native renderer");
    return BitmapData.fromRgbaBytes(r.width, r.height, t.getImageData(0, 0, r.width, r.height).data);
  }
  static fromPixelWriter(e, r, t, i = true, s = 0) {
    let o = BitmapData.createUninitialized(e, r, i, s);
    o.syncPixelsFromCanvas();
    t(o._pixels, o.width, o.height);
    o.markAllPixelsDirty();
    return o;
  }
  static fromPixelWriterToCanvas(e, t, r) {
    let a = BitmapData.fromPixelWriter(e, t, r);
    if (a._context != null) {
      a.flushPixelsToCanvas();
      a.markCanvasDirty(0, 0, a.width, a.height);
    }
    return a;
  }
  static createUninitialized(e, r, t, i = 0) {
    return new BitmapData(e, r, t, i, true, false);
  }
  static normalizeDimension(e) {
    return Number.isFinite(e) ? Math.max(1, Math.trunc(e)) : 1;
  }
  width;
  height;
  transparent;
  _isDisposed = false;
  _pixels;
  _fillPixel;
  _surfaceCanvas;
  _context;
  _surfaceImageData = null;
  _surfaceTexture;
  _pixelsDirty = false;
  _canvasDirty = false;
  _textureDirty = false;
  _lockCount = 0;
  _pixelDirtyLeft = 0;
  _pixelDirtyTop = 0;
  _pixelDirtyRight = 0;
  _pixelDirtyBottom = 0;
  _canvasDirtyLeft = 0;
  _canvasDirtyTop = 0;
  _canvasDirtyRight = 0;
  _canvasDirtyBottom = 0;
  constructor(e, r, t = true, i = 4294967295, s = true, o = true) {
    if (!IS_LITTLE_ENDIAN) throw new Error("BitmapData browser bridge requires a little-endian platform.");
    Object.defineProperty(this, BITMAP_DATA_BRAND, {
      value: true,
      enumerable: false,
      configurable: false,
      writable: false,
    });
    this.width = BitmapData.normalizeDimension(e);
    this.height = BitmapData.normalizeDimension(r);
    this.transparent = t;
    this._fillPixel = this.argbToNativePixel(i >>> 0);
    this._surfaceCanvas = createCanvasSurface(this.width, this.height);
    this._context = getCanvasContext2d(this._surfaceCanvas);
    this._surfaceTexture = this._surfaceCanvas && s ? createCanvasTexture(this._surfaceCanvas) : Texture.EMPTY;
    this._pixels = BitmapData.EMPTY_PIXELS;
    if (o && this._context != null && this._fillPixel >>> 24 === 255) {
      this._context.save();
      this._context.fillStyle = this.getCanvasFillStyle(i);
      this._context.fillRect(0, 0, this.width, this.height);
      this._context.restore();
    } else {
      if (o && this._fillPixel >>> 24) {
        this.syncPixelsFromCanvas();
        this.markAllPixelsDirty();
        this.flushPixelsToCanvas();
      }
    }
  }
  static [Symbol.hasInstance](e) {
    return typeof e == "object" && e !== null && e[BITMAP_DATA_BRAND] === true;
  }
  get rect() {
    return new FlashRectangle(0, 0, this.width, this.height);
  }
  get disposed() {
    return this._isDisposed;
  }
  get texture() {
    return this._isDisposed
      ? Texture.EMPTY
      : (this._surfaceTexture === Texture.EMPTY &&
          this._surfaceCanvas != null &&
          ((this._surfaceTexture = createCanvasTexture(this._surfaceCanvas)), (this._textureDirty = true)),
        this.flushPixelsToCanvas(),
        this.updateTextureSource(),
        this._surfaceTexture);
  }
  lock() {
    this._lockCount += 1;
  }
  unlock() {
    if (!(this._lockCount > 0 && ((this._lockCount -= 1), this._lockCount > 0))) {
      this.flushPixelsToCanvas();
      this.updateTextureSource();
    }
  }
  dispose() {
    if (!this._isDisposed) {
      this._isDisposed = true;
      if (this._surfaceTexture !== Texture.EMPTY) {
        this._surfaceTexture.destroy(true);
      }
      this._surfaceTexture = Texture.EMPTY;
      this._pixels = BitmapData.EMPTY_PIXELS;
      if (this._surfaceCanvas != null) {
        this._surfaceCanvas.width = 0;
        this._surfaceCanvas.height = 0;
      }
      this._surfaceCanvas = null;
      this._context = null;
      this._surfaceImageData = null;
    }
  }
  setPixel(e, r, t) {
    this.setPixel32(e, r, (this.getPixel32(e, r) & 4278190080) | (t & 16777215));
  }
  threshold(e, r, t, i, s, o = 0, d = 4294967295, c = false) {
    if (e == null || r == null || t == null || i == null) throw new TypeError("Null threshold argument");
    let f;
    switch (i) {
      case "<":
        f = __name((k, S) => k < S, "compare");
        break;
      case "<=":
        f = __name((k, S) => k <= S, "compare");
        break;
      case ">":
        f = __name((k, S) => k > S, "compare");
        break;
      case ">=":
        f = __name((k, S) => k >= S, "compare");
        break;
      case "==":
        f = __name((k, S) => k === S, "compare");
        break;
      case "!=":
        f = __name((k, S) => k !== S, "compare");
        break;
      default:
        throw new ArgumentError("Invalid threshold operation");
    }
    this.syncPixelsFromCanvas();
    e.syncPixelsFromCanvas();
    let l = r.x | 0;
    let b = r.y | 0;
    let _ = t.x | 0;
    let u = t.y | 0;
    let p = Math.max(0, -l, -_);
    let m = Math.max(0, -b, -u);
    let v = Math.min(r.width | 0, e.width - l, this.width - _);
    let w = Math.min(r.height | 0, e.height - b, this.height - u);
    let I = (s & d) >>> 0;
    let C = e === this ? e._pixels.slice() : e._pixels;
    let W = this.argbToNativePixel(o >>> 0);
    let R = 0;
    for (let k = m; k < w; k++)
      for (let S = p; S < v; S++) {
        let z = e.nativePixelToArgb(C[(b + k) * e.width + l + S]);
        let G = (u + k) * this.width + _ + S;
        if (f((z & d) >>> 0, I)) {
          this._pixels[G] = W;
          R++;
        } else {
          if (c) {
            this._pixels[G] = this.argbToNativePixel(z);
          }
        }
      }
    this.markPixelsDirty(_ + p, u + m, v - p, w - m);
    return R >>> 0;
  }
  getPixel(e, r) {
    return this.getPixel32(e, r) & 16777215;
  }
  setPixel32(e, r, t) {
    this.syncPixelsFromCanvas();
    !(e < 0 || r < 0 || e >= this.width || r >= this.height) &&
      ((this._pixels[r * this.width + e] = this.argbToNativePixel(t >>> 0)), this.markPixelDirtyAt(e, r));
  }
  getPixel32(e, r) {
    this.syncPixelsFromCanvas();
    return e < 0 || r < 0 || e >= this.width || r >= this.height
      ? 0
      : this.nativePixelToArgb(this._pixels[r * this.width + e] ?? 0);
  }
  getVector(e) {
    this.syncPixelsFromCanvas();
    let r = Math.max(0, Math.floor(e.x));
    let t = Math.max(0, Math.floor(e.y));
    let i = Math.min(this.width, Math.ceil(e.right));
    let s = Math.min(this.height, Math.ceil(e.bottom));
    if (r >= i || t >= s) return [];
    let o = i - r;
    let d = new Uint32Array((s - t) * o);
    let c = 0;
    for (let f = t; f < s; f++) {
      let l = f * this.width + r;
      let b = l + o;
      d.set(this._pixels.subarray(l, b), c);
      c += o;
    }
    return Array.from(d, (f) => this.nativePixelToArgb(f >>> 0));
  }
  setVector(e, r) {
    this.syncPixelsFromCanvas();
    let t = Math.max(0, Math.floor(e.x));
    let i = Math.max(0, Math.floor(e.y));
    let s = Math.min(this.width, Math.ceil(e.right));
    let o = Math.min(this.height, Math.ceil(e.bottom));
    if (t >= s || i >= o) return;
    let d = Uint32Array.from(r, (l) => this.argbToNativePixel(Number(l ?? 0) >>> 0));
    let c = s - t;
    let f = 0;
    for (let l = i; l < o; l++) {
      let b = l * this.width + t;
      let _ = d.subarray(f, f + c);
      this._pixels.set(_, b);
      f += c;
    }
    this.markPixelsDirty(t, i, s - t, o - i);
  }
  getPixels(e) {
    let r = new ByteArray();
    for (let t of this.getVector(e)) r.writeUnsignedInt(t);
    r.position = 0;
    return r;
  }
  setPixels(e, r) {
    let t = e.intersection(this.rect);
    let i = Math.max(0, Math.ceil(t.right) - Math.floor(t.x)) * Math.max(0, Math.ceil(t.bottom) - Math.floor(t.y));
    if (r.bytesAvailable < i * 4) throw new RangeError("Insufficient pixel data.");
    let s = new Uint32Array(i);
    for (let o = 0; o < i; o++) s[o] = r.readUnsignedInt();
    this.setVector(t, s);
  }
  clone() {
    if (this._pixels === BitmapData.EMPTY_PIXELS && !this._canvasDirty && !this._isDisposed)
      return new BitmapData(this.width, this.height, this.transparent, this.nativePixelToArgb(this._fillPixel));
    this.syncPixelsFromCanvas();
    let e = new BitmapData(this.width, this.height, this.transparent, 0);
    e.syncPixelsFromCanvas();
    e._pixels.set(this._pixels);
    e.markPixelsDirty(0, 0, e.width, e.height);
    return e;
  }
  hitTest(e, r, t) {
    let i = Math.floor(t.x - e.x);
    let s = Math.floor(t.y - e.y);
    return i < 0 || s < 0 || i >= this.width || s >= this.height
      ? false
      : this.transparent
        ? ((this.getPixel32(i, s) >>> 24) & 255) >= (r & 255)
        : true;
  }
  createAlphaHitMask(e = 128) {
    this.syncPixelsFromCanvas();
    let r = Math.max(0, Math.min(255, e | 0));
    let t = this.width * this.height;
    let i = new Uint32Array(Math.ceil(t / 32));
    for (let s = 0; s < t; s++) {
      if ((((this._pixels[s] ?? 0) >>> 24) & 255) < r) continue;
      let d = s % 32;
      let c = (s / 32) | 0;
      i[c] |= 1 << d;
    }
    return i;
  }
  fillRect(e, r) {
    let t = Math.max(0, e.x | 0);
    let i = Math.max(0, e.y | 0);
    let s = Math.min(this.width, Math.ceil(e.x + e.width));
    let o = Math.min(this.height, Math.ceil(e.y + e.height));
    if (t >= s || i >= o) return;
    if (this._context != null && !this._pixelsDirty) {
      this._context.save();
      this._context.beginPath();
      this._context.rect(t, i, s - t, o - i);
      this._context.clip();
      this._context.globalCompositeOperation = "copy";
      this._context.fillStyle = this.getCanvasFillStyle(r >>> 0);
      this._context.fillRect(t, i, s - t, o - i);
      this._context.restore();
      this.markCanvasDirty(t, i, s - t, o - i);
      return;
    }
    this.syncPixelsFromCanvas();
    let d = this.argbToNativePixel(r >>> 0);
    for (let c = i; c < o; c++) {
      let f = c * this.width + t;
      let l = c * this.width + s;
      this._pixels.fill(d, f, l);
    }
    this.markPixelsDirty(t, i, s - t, o - i);
  }
  copyPixels(e, r, t, i, s, o = false) {
    let d = i == null && !o && e.transparent && !this.transparent;
    let c = Math.max(0, r.x | 0);
    let f = Math.max(0, r.y | 0);
    let l = Math.max(0, r.width | 0);
    let b = Math.max(0, r.height | 0);
    let _ = t.x | 0;
    let u = t.y | 0;
    if (l <= 0 || b <= 0) return;
    if (
      i == null &&
      (this.flushPixelsToCanvas(), e.flushPixelsToCanvas(), this._context != null && e._surfaceCanvas != null)
    ) {
      this._context.save();
      this._context.imageSmoothingEnabled = false;
      this._context.beginPath();
      this._context.rect(_, u, l, b);
      this._context.clip();
      this._context.globalCompositeOperation = d || o ? "source-over" : "copy";
      this._context.drawImage(e._surfaceCanvas, c, f, l, b, _, u, l, b);
      this._context.restore();
      this.markCanvasDirty(_, u, l, b);
      return;
    }
    this.syncPixelsFromCanvas();
    e.syncPixelsFromCanvas();
    i?.syncPixelsFromCanvas();
    let p = c;
    let m = f;
    let v = l;
    let w = b;
    let I = (s?.x ?? 0) | 0;
    let C = (s?.y ?? 0) | 0;
    if (_ < 0) {
      let W = -_;
      p += W;
      I += W;
      v -= W;
      _ = 0;
    }
    if (u < 0) {
      let W = -u;
      m += W;
      C += W;
      w -= W;
      u = 0;
    }
    v = Math.min(v, e.width - p, this.width - _);
    w = Math.min(w, e.height - m, this.height - u);
    if (i != null) {
      v = Math.min(v, i.width - I);
      w = Math.min(w, i.height - C);
    }
    if (!(v <= 0 || w <= 0)) {
      for (let W = 0; W < w; W++) {
        let R = (m + W) * e.width;
        let k = (u + W) * this.width;
        let S = i != null ? (C + W) * i.width : 0;
        for (let z = 0; z < v; z++) {
          let G = R + p + z;
          let Y = k + _ + z;
          let X = e._pixels[G] ?? 0;
          if (i != null) {
            let ee = i._pixels[S + I + z] ?? 0;
            X = (X & 16777215) | (ee & 4278190080);
          }
          this._pixels[Y] = o || d ? this.blendPixelOver(X, this._pixels[Y] ?? 0) : X;
        }
      }
      this.markPixelsDirty(_, u, v, w);
    }
  }
  copyChannel(e, r, t, i, s) {
    this.syncPixelsFromCanvas();
    e.syncPixelsFromCanvas();
    let o = this.getChannelShift(i);
    let d = this.getChannelShift(s);
    let c = Math.max(0, r.x | 0);
    let f = Math.max(0, r.y | 0);
    let l = Math.max(0, r.width | 0);
    let b = Math.max(0, r.height | 0);
    if (l <= 0 || b <= 0 || o == null || d == null) return;
    let _ = c;
    let u = f;
    let p = t.x | 0;
    let m = t.y | 0;
    let v = l;
    let w = b;
    if (p < 0) {
      let C = -p;
      _ += C;
      v -= C;
      p = 0;
    }
    if (m < 0) {
      let C = -m;
      u += C;
      w -= C;
      m = 0;
    }
    v = Math.min(v, e.width - _, this.width - p);
    w = Math.min(w, e.height - u, this.height - m);
    if (v <= 0 || w <= 0) return;
    let I = ~(255 << d);
    for (let C = 0; C < w; C++) {
      let W = (u + C) * e.width;
      let R = (m + C) * this.width;
      for (let k = 0; k < v; k++) {
        let S = W + _ + k;
        let z = R + p + k;
        let G = e._pixels[S] ?? 0;
        let Y = this._pixels[z] ?? 0;
        let X = (G >>> o) & 255;
        this._pixels[z] = (Y & I) | (X << d);
      }
    }
    this.markPixelsDirty(p, m, v, w);
  }
  paletteMap(e, r, t, i, s, o, d) {
    this.syncPixelsFromCanvas();
    e.syncPixelsFromCanvas();
    let c = Math.max(0, r.x | 0);
    let f = Math.max(0, r.y | 0);
    let l = t.x | 0;
    let b = t.y | 0;
    let _ = Math.max(0, r.width | 0);
    let u = Math.max(0, r.height | 0);
    if (!(_ <= 0 || u <= 0)) {
      if (l < 0) {
        let p = -l;
        c += p;
        _ -= p;
        l = 0;
      }
      if (b < 0) {
        let p = -b;
        f += p;
        u -= p;
        b = 0;
      }
      _ = Math.min(_, e.width - c, this.width - l);
      u = Math.min(u, e.height - f, this.height - b);
      if (!(_ <= 0 || u <= 0)) {
        for (let p = 0; p < u; p++) {
          let m = (f + p) * e.width;
          let v = (b + p) * this.width;
          for (let w = 0; w < _; w++) {
            let I = e._pixels[m + c + w] ?? 0;
            let C = I & 255;
            let W = (I >>> 8) & 255;
            let R = (I >>> 16) & 255;
            let k = (I >>> 24) & 255;
            let S =
              ((i != null ? Number(i[C] ?? 0) >>> 0 : C << 16) +
                (s != null ? Number(s[W] ?? 0) >>> 0 : W << 8) +
                (o != null ? Number(o[R] ?? 0) >>> 0 : R) +
                (d != null ? Number(d[k] ?? 0) >>> 0 : k << 24)) >>>
              0;
            this._pixels[v + l + w] = this.argbToNativePixel(S);
          }
        }
        this.markPixelsDirty(l, b, _, u);
      }
    }
  }
  draw(e, r, t, i, s, o = false) {
    this.flushPixelsToCanvas();
    let d = this._context;
    let c = t != null && !this.isIdentityColorTransform(t) ? t : null;
    if (
      e instanceof TextField &&
      d != null &&
      (!i || i === BlendMode.NORMAL) &&
      (r?.a ?? 1) === 1 &&
      (r?.d ?? 1) === 1 &&
      !(r?.b ?? 0) &&
      !(r?.c ?? 0) &&
      e.drawNativeTextInto(d, r?.tx ?? 0, r?.ty ?? 0, c, s ?? null)
    ) {
      this.markCanvasDirty(r?.tx ?? 0, r?.ty ?? 0, e.width, e.height);
      return;
    }
    let f = e instanceof TextField && c != null && e.canDrawNativeDirect() ? c : null;
    let l = this.resolveDrawSource(e, f, !i || i === BlendMode.NORMAL ? r : void 0);
    let b = l?.surface ?? null;
    let _ = l?.surfaceOffsetX ?? 0;
    let u = l?.surfaceOffsetY ?? 0;
    let p = l?.temporaryBitmapData ?? null;
    let m = c != null && f == null && b != null ? this.applyColorTransformToSurface(b, c) : b;
    let v =
      _ !== 0 || u !== 0
        ? new FlashMatrix(
            r?.a ?? 1,
            r?.b ?? 0,
            r?.c ?? 0,
            r?.d ?? 1,
            (r?.tx ?? 0) + (r?.a ?? 1) * _ + (r?.c ?? 0) * u,
            (r?.ty ?? 0) + (r?.b ?? 0) * _ + (r?.d ?? 1) * u,
          )
        : r;
    try {
      if (d == null || m == null) return;
      let w =
        c != null && f == null && this.isAlphaOnlyColorTransform(c) ? Math.max(0, Math.min(1, c.alphaMultiplier)) : 1;
      let I = this.toCanvasCompositeOperation(i);
      let C =
        e instanceof BitmapData && s == null
          ? BitmapData.computeAxisAlignedDrawRect(this.width, this.height, e.width, e.height, v)
          : null;
      let W = this.resolveSpecialBlendStrategy(i, w);
      let R = s ?? C;
      if (e instanceof BitmapData && R != null)
        switch (W.type) {
          case "native-derived":
            if (this.drawNativeDerivedBlend(m, v, R, W.blendMode)) return;
            break;
          case "cpu-fallback":
            if (this.drawCpuFallbackBlend(e, v, R, w, W.blendMode)) return;
            break;
        }
      if (
        e instanceof BitmapData &&
        ((s != null && this.drawAxisAlignedClipped(m, v, s, o, w, I)) ||
          (C != null && this.drawAxisAlignedClipped(m, v, C, o, w, I)))
      )
        return;
      d.save();
      d.imageSmoothingEnabled = o;
      if (s != null) {
        d.setTransform(1, 0, 0, 1, 0, 0);
        d.beginPath();
        d.rect(s.x, s.y, s.width, s.height);
        d.clip();
      }
      d.setTransform(v?.a ?? 1, v?.b ?? 0, v?.c ?? 0, v?.d ?? 1, v?.tx ?? 0, v?.ty ?? 0);
      d.globalAlpha = w;
      d.globalCompositeOperation = I;
      d.drawImage(m, 0, 0);
      d.restore();
      if (s != null) {
        this.markCanvasDirty(s.x, s.y, s.width, s.height);
      } else {
        this.markCanvasDirty(0, 0, this.width, this.height);
      }
    } finally {
      p?.dispose();
    }
  }
  static computeAxisAlignedDrawRect(e, r, t, i, s) {
    let o = s?.a ?? 1;
    let d = s?.b ?? 0;
    let c = s?.c ?? 0;
    let f = s?.d ?? 1;
    let l = s?.tx ?? 0;
    let b = s?.ty ?? 0;
    if (d !== 0 || c !== 0 || f !== 1 || (o !== 1 && o !== -1)) return null;
    let _ = o === -1 ? l - t : l;
    let u = o === -1 ? l : l + t;
    let p = b;
    let m = b + i;
    let v = Math.max(0, _);
    let w = Math.max(0, p);
    let I = Math.min(e, u);
    let C = Math.min(r, m);
    return I <= v || C <= w ? null : new FlashRectangle(v, w, I - v, C - w);
  }
  drawNativeDerivedBlend(e, r, t, i) {
    if (t == null || this._context == null) return false;
    let s = r?.a ?? 1;
    let o = r?.b ?? 0;
    let d = r?.c ?? 0;
    let c = r?.d ?? 1;
    let f = r?.tx ?? 0;
    let l = r?.ty ?? 0;
    if (s !== 1 || o !== 0 || d !== 0 || c !== 1) return false;
    let b = Math.max(0, Math.floor(t.x));
    let _ = Math.max(0, Math.floor(t.y));
    let u = Math.max(0, Math.ceil(t.width));
    let p = Math.max(0, Math.ceil(t.height));
    let m = Math.floor(t.x - f);
    let v = Math.floor(t.y - l);
    if (u <= 0 || p <= 0) return false;
    switch (i) {
      case BlendMode.INVERT: {
        let w = this.cropSurface(e, m, v, u, p);
        if (w == null) return false;
        let I = this.createTintedSurface(w, 16777215);
        return I == null ? false : this.compositeSurface(I, b, _, u, p, "difference");
      }
      default:
        return false;
    }
  }
  drawCpuFallbackBlend(e, r, t, i, s) {
    if (t == null) return false;
    let o = r?.a ?? 1;
    let d = r?.b ?? 0;
    let c = r?.c ?? 0;
    let f = r?.d ?? 1;
    let l = r?.tx ?? 0;
    let b = r?.ty ?? 0;
    if (o !== 1 || d !== 0 || c !== 0 || f !== 1) return false;
    let _ = Math.max(0, Math.floor(t.x));
    let u = Math.max(0, Math.floor(t.y));
    let p = Math.max(0, Math.ceil(t.width));
    let m = Math.max(0, Math.ceil(t.height));
    let v = Math.floor(t.x - l);
    let w = Math.floor(t.y - b);
    if (p <= 0 || m <= 0 || v < 0 || w < 0 || v + p > e.width || w + m > e.height) return false;
    this.syncPixelsFromCanvas();
    e.syncPixelsFromCanvas();
    let I = Math.max(0, Math.min(255, Math.round(i * 255)));
    for (let C = 0; C < m; C += 1) {
      let W = (w + C) * e.width;
      let R = (u + C) * this.width;
      for (let k = 0; k < p; k += 1) {
        let S = e._pixels[W + v + k] ?? 0;
        let z = (S >>> 24) & 255;
        if (z <= 0) continue;
        let G = Math.max(0, Math.min(255, Math.round((z * I) / 255)));
        if (G <= 0) continue;
        let Y = R + _ + k;
        let X = this._pixels[Y] ?? 0;
        let ee = (X >>> 24) & 255;
        let te = (X >>> 16) & 255;
        let oe = (X >>> 8) & 255;
        let He = X & 255;
        let le = He;
        let Qe = oe;
        let yr = te;
        switch (s) {
          case BlendMode.SUBTRACT: {
            let be = (S >>> 16) & 255;
            let ke = (S >>> 8) & 255;
            let Se = S & 255;
            le = clampColorChannel(He - Math.round((Se * G) / 255));
            Qe = clampColorChannel(oe - Math.round((ke * G) / 255));
            yr = clampColorChannel(te - Math.round((be * G) / 255));
            break;
          }
          case BlendMode.INVERT:
            le = Math.round((He * (255 - G) + (255 - He) * G) / 255);
            Qe = Math.round((oe * (255 - G) + (255 - oe) * G) / 255);
            yr = Math.round((te * (255 - G) + (255 - te) * G) / 255);
            break;
        }
        let q = this.transparent ? clampColorChannel(G + Math.round((ee * (255 - G)) / 255)) : 255;
        this._pixels[Y] = ((q << 24) | (yr << 16) | (Qe << 8) | le) >>> 0;
      }
    }
    this.markPixelsDirty(_, u, p, m);
    return true;
  }
  drawAxisAlignedClipped(e, r, t, i, s, o) {
    if (this._context == null) return false;
    let d = r?.a ?? 1;
    let c = r?.b ?? 0;
    let f = r?.c ?? 0;
    let l = r?.d ?? 1;
    let b = r?.tx ?? 0;
    let _ = r?.ty ?? 0;
    if (c !== 0 || f !== 0 || l !== 1 || (d !== 1 && d !== -1)) return false;
    let u = Math.max(0, Math.round(t.width));
    let p = Math.max(0, Math.round(t.height));
    if (u <= 0 || p <= 0) return false;
    let m = t.x - b;
    let v = t.y - _;
    if (d === -1) {
      m = b - t.x - t.width;
    }
    let w = Math.max(0, Math.round(e.width));
    let I = Math.max(0, Math.round(e.height));
    if (m >= 0 && v >= 0 && m + u <= w && v + p <= I) {
      this._context.save();
      this._context.imageSmoothingEnabled = i;
      this._context.beginPath();
      this._context.rect(t.x, t.y, t.width, t.height);
      this._context.clip();
      this._context.globalAlpha = s;
      this._context.globalCompositeOperation = o;
      if (d === -1) {
        this._context.setTransform(-1, 0, 0, 1, 0, 0);
        this._context.drawImage(e, m, v, u, p, -t.x - u, t.y, u, p);
      } else {
        this._context.setTransform(1, 0, 0, 1, 0, 0);
        this._context.drawImage(e, m, v, u, p, t.x, t.y, u, p);
      }
      this._context.restore();
      this.markCanvasDirty(t.x, t.y, t.width, t.height);
      return true;
    }
    let W = this.cropSurface(e, m, v, u, p);
    return W == null
      ? false
      : (this._context.save(),
        (this._context.imageSmoothingEnabled = i),
        this._context.beginPath(),
        this._context.rect(t.x, t.y, t.width, t.height),
        this._context.clip(),
        (this._context.globalAlpha = s),
        (this._context.globalCompositeOperation = o),
        d === -1
          ? (this._context.setTransform(-1, 0, 0, 1, 0, 0), this._context.drawImage(W, -t.x - u, t.y, u, p))
          : (this._context.setTransform(1, 0, 0, 1, 0, 0), this._context.drawImage(W, t.x, t.y, u, p)),
        this._context.restore(),
        this.markCanvasDirty(t.x, t.y, t.width, t.height),
        true);
  }
  resolveSpecialBlendStrategy(e, r = 1) {
    switch ((e ?? BlendMode.NORMAL).toLowerCase()) {
      case BlendMode.INVERT:
        return r === 1
          ? { type: "native-derived", blendMode: BlendMode.INVERT }
          : { type: "cpu-fallback", blendMode: BlendMode.INVERT };
      case BlendMode.SUBTRACT:
        return { type: "cpu-fallback", blendMode: BlendMode.SUBTRACT };
      default:
        return { type: "none" };
    }
  }
  toCanvasCompositeOperation(e) {
    switch ((e ?? BlendMode.NORMAL).toLowerCase()) {
      case BlendMode.ADD:
        return "lighter";
      case BlendMode.DARKEN:
        return "darken";
      case BlendMode.LIGHTEN:
        return "lighten";
      case BlendMode.DIFFERENCE:
        return "difference";
      case BlendMode.HARDLIGHT:
        return "hard-light";
      case BlendMode.MULTIPLY:
        return "multiply";
      case BlendMode.OVERLAY:
        return "overlay";
      case BlendMode.SCREEN:
        return "screen";
      default:
        return "source-over";
    }
  }
  getChannelShift(e) {
    switch (e) {
      case BitmapDataChannel.RED:
        return 0;
      case BitmapDataChannel.GREEN:
        return 8;
      case BitmapDataChannel.BLUE:
        return 16;
      case BitmapDataChannel.ALPHA:
        return 24;
      default:
        return null;
    }
  }
  colorTransform(e, r) {
    if (this.isIdentityColorTransform(r)) return;
    let t = Math.max(0, Math.floor(e.x));
    let i = Math.max(0, Math.floor(e.y));
    let s = Math.min(this.width, Math.ceil(e.right));
    let o = Math.min(this.height, Math.ceil(e.bottom));
    if (!(t >= s || i >= o)) {
      this.syncPixelsFromCanvas();
      for (let d = i; d < o; d++) {
        let c = d * this.width;
        for (let f = t; f < s; f++) {
          let l = c + f;
          let b = this._pixels[l] ?? 0;
          let _ = (b >>> 24) & 255;
          let u = (b >>> 16) & 255;
          let p = (b >>> 8) & 255;
          let m = b & 255;
          let v = clampColorChannel(m * r.redMultiplier + r.redOffset);
          let w = clampColorChannel(p * r.greenMultiplier + r.greenOffset);
          let I = clampColorChannel(u * r.blueMultiplier + r.blueOffset);
          let C = this.transparent ? clampColorChannel(_ * r.alphaMultiplier + r.alphaOffset) : 255;
          this._pixels[l] = ((C << 24) | (I << 16) | (w << 8) | v) >>> 0;
        }
      }
      this.markPixelsDirty(t, i, s - t, o - i);
    }
  }
  applyFilter(e, r, t, i) {
    if (i instanceof FlashColorMatrixFilter) {
      this.applyColorMatrixFilter(e, r, t, i);
      return;
    }
    if (i instanceof BlurFilter && (i.quality === 0 || (i.blurX <= 1 && i.blurY <= 1))) {
      this.copyPixels(e, r, t);
      return;
    }
    if (
      i instanceof BlurFilter &&
      (r.x !== 0 ||
        r.y !== 0 ||
        r.width !== e.width ||
        r.height !== e.height ||
        t.x !== 0 ||
        t.y !== 0 ||
        this.width !== e.width ||
        this.height !== e.height ||
        !e.transparent ||
        !this.transparent)
    )
      throw new Error(
        "BitmapData active BlurFilter only supports full transparent bitmaps of equal size at the origin",
      );
    this.flushPixelsToCanvas();
    e.flushPixelsToCanvas();
    if (this._context == null) {
      if (i instanceof BlurFilter) throw new Error("BitmapData BlurFilter requires a native canvas and renderer");
      return;
    }
    let s = e.getSyncedSurfaceCanvas();
    let o = Math.max(0, r.width | 0);
    let d = Math.max(0, r.height | 0);
    if (s == null || o <= 0 || d <= 0) return;
    let c = this.cropSurface(s, Math.max(0, r.x | 0), Math.max(0, r.y | 0), o, d);
    if (c == null) return;
    let f = i instanceof BlurFilter ? blurCanvas(c, i) : (this.applyGlowFilterToSurface(c, i) ?? c);
    if (f == null) throw new Error("BitmapData BlurFilter requires an initialized native renderer");
    this._context.save();
    this._context.beginPath();
    this._context.rect(t.x, t.y, o, d);
    this._context.clip();
    this._context.globalCompositeOperation = "copy";
    this._context.drawImage(f, t.x, t.y, o, d);
    this._context.restore();
    this.markCanvasDirty(t.x, t.y, o, d);
  }
  getSyncedSurfaceCanvas() {
    this.flushPixelsToCanvas();
    return this._surfaceCanvas;
  }
  resolveDrawSource(e, r, t) {
    if (e instanceof BitmapData) {
      let i = e.getSyncedSurfaceCanvas();
      return i != null ? { surface: i, surfaceOffsetX: 0, surfaceOffsetY: 0, temporaryBitmapData: null } : null;
    }
    if (e instanceof Bitmap) {
      let i = e.bitmapData?.getSyncedSurfaceCanvas() ?? null;
      return i != null ? { surface: i, surfaceOffsetX: 0, surfaceOffsetY: 0, temporaryBitmapData: null } : null;
    }
    if (e instanceof TextField) {
      let i = this.renderTextFieldSurface(e, r);
      return i != null ? { surface: i, surfaceOffsetX: 0, surfaceOffsetY: 0, temporaryBitmapData: null } : null;
    }
    return e instanceof DisplayObject ? this.extractDisplayObjectSurface(e, t) : null;
  }
  extractDisplayObjectSurface(e, r) {
    let t = getApplicationRenderer()?.extract ?? null;
    let i = e.getPixiContainer();
    if (t == null || i == null) return null;
    let s = i.visible;
    let o = i.renderable;
    if (s === false) {
      i.visible = true;
    }
    if (o === false) {
      i.renderable = true;
    }
    try {
      let d = i.getLocalBounds?.() ?? null;
      let c = Number.isFinite(d?.x) ? (d?.x ?? 0) : 0;
      let f = Number.isFinite(d?.y) ? (d?.y ?? 0) : 0;
      let l = Math.max(1, Math.ceil(Number.isFinite(d?.width) ? (d?.width ?? 1) : Math.max(1, e.width)));
      let b = Math.max(1, Math.ceil(Number.isFinite(d?.height) ? (d?.height ?? 1) : Math.max(1, e.height)));
      if (t.texture != null) {
        let u;
        if (
          r?.a === 1 &&
          r.d === 1 &&
          r.b === 0 &&
          r.c === 0 &&
          Number.isInteger(c + r.tx) &&
          Number.isInteger(f + r.ty) &&
          d != null &&
          (l > this.width || b > this.height) &&
          ((u = new Rectangle(-r.tx, -r.ty, this.width, this.height)),
          u.fit(new Rectangle(c, f, Math.max(1, Math.floor(d.width)), Math.max(1, Math.floor(d.height)))),
          u.width <= 0 || u.height <= 0)
        )
          return null;
        let p = t.texture({ target: i, frame: u, resolution: 1, antialias: false, clearColor: "#00000000" });
        try {
          let m = extractTextureCanvas(p);
          return m == null
            ? null
            : { surface: m, surfaceOffsetX: u?.x ?? c, surfaceOffsetY: u?.y ?? f, temporaryBitmapData: null };
        } finally {
          p.destroy(true);
        }
      }
      let _ = t.pixels?.(i) ?? null;
      if (_ != null && _.length >= l * b * 4) {
        let u = BitmapData.fromRgbaBytes(l, b, _);
        let p = u.getSyncedSurfaceCanvas();
        if (p != null) return { surface: p, surfaceOffsetX: c, surfaceOffsetY: f, temporaryBitmapData: u };
        u.dispose();
      }
      try {
        let u = t.canvas?.({ target: i, resolution: 1, antialias: false, clearColor: "#00000000" }) ?? null;
        if (u != null) return { surface: u, surfaceOffsetX: c, surfaceOffsetY: f, temporaryBitmapData: null };
      } catch {
        return null;
      }
      return null;
    } finally {
      i.visible = s;
      i.renderable = o;
    }
  }
  renderTextFieldSurface(e, r = null) {
    return e.renderToCanvas(r);
  }
  applyColorTransformToSurface(e, r) {
    if (this.isAlphaOnlyColorTransform(r)) return e;
    if (this.isSolidTintColorTransform(r)) {
      let f = Math.max(1, Math.ceil(e.width || 1));
      let l = Math.max(1, Math.ceil(e.height || 1));
      let b = createCanvasSurface(f, l);
      let _ = getCanvasContext2d(b);
      return b == null || _ == null
        ? e
        : (_.clearRect(0, 0, f, l),
          _.drawImage(e, 0, 0),
          (_.globalCompositeOperation = "source-in"),
          (_.fillStyle = toCssRgba(r.color, r.alphaMultiplier)),
          _.fillRect(0, 0, f, l),
          (_.globalCompositeOperation = "source-over"),
          b);
    }
    let t = Math.max(1, Math.ceil(e.width || 1));
    let i = Math.max(1, Math.ceil(e.height || 1));
    let s = createCanvasSurface(t, i);
    let o = getCanvasContext2d(s);
    if (s == null || o == null) return e;
    o.drawImage(e, 0, 0);
    let d = o.getImageData(0, 0, t, i);
    let c = d.data;
    for (let f = 0; f < c.length; f += 4) {
      c[f] = clampColorChannel((c[f] ?? 0) * r.redMultiplier + r.redOffset);
      c[f + 1] = clampColorChannel((c[f + 1] ?? 0) * r.greenMultiplier + r.greenOffset);
      c[f + 2] = clampColorChannel((c[f + 2] ?? 0) * r.blueMultiplier + r.blueOffset);
      c[f + 3] = clampColorChannel((c[f + 3] ?? 0) * r.alphaMultiplier + r.alphaOffset);
    }
    o.putImageData(d, 0, 0);
    return s;
  }
  createTintedSurface(e, r, t = 1) {
    let i = Math.max(1, Math.ceil(e.width || 1));
    let s = Math.max(1, Math.ceil(e.height || 1));
    let o = createCanvasSurface(i, s);
    let d = getCanvasContext2d(o);
    return o == null || d == null
      ? null
      : (d.clearRect(0, 0, i, s),
        d.drawImage(e, 0, 0),
        (d.globalCompositeOperation = "source-in"),
        (d.fillStyle = toCssRgba(r, t)),
        d.fillRect(0, 0, i, s),
        (d.globalCompositeOperation = "source-over"),
        o);
  }
  cropSurface(e, r, t, i, s) {
    let o = Math.max(1, Math.ceil(i));
    let d = Math.max(1, Math.ceil(s));
    let c = createCanvasSurface(o, d);
    let f = getCanvasContext2d(c);
    if (c == null || f == null) return null;
    f.clearRect(0, 0, o, d);
    let l = Math.max(0, Math.floor(r));
    let b = Math.max(0, Math.floor(t));
    let _ = Math.max(0, -Math.floor(r));
    let u = Math.max(0, -Math.floor(t));
    let p = Math.max(0, Math.min(e.width - l, o - _));
    let m = Math.max(0, Math.min(e.height - b, d - u));
    if (p > 0 && m > 0) {
      f.drawImage(e, l, b, p, m, _, u, p, m);
    }
    return c;
  }
  compositeSurface(e, r, t, i, s, o) {
    return this._context == null || i <= 0 || s <= 0
      ? false
      : (this._context.save(),
        this._context.beginPath(),
        this._context.rect(r, t, i, s),
        this._context.clip(),
        (this._context.globalCompositeOperation = o),
        this._context.drawImage(e, r, t, i, s),
        this._context.restore(),
        this.markCanvasDirty(r, t, i, s),
        true);
  }
  applyGlowFilterToSurface(e, r) {
    let t = Math.max(1, Math.ceil(e.width || 1));
    let i = Math.max(1, Math.ceil(e.height || 1));
    let s = createCanvasSurface(t, i);
    let o = getCanvasContext2d(s);
    if (s == null || o == null) return null;
    let d = blurCanvas(e, new BlurFilter(r.blurX, r.blurY, r.quality));
    let c = getCanvasContext2d(e);
    let f = d == null ? null : getCanvasContext2d(d);
    if (c == null || f == null) throw new Error("BitmapData GlowFilter requires a native renderer");
    let l = c.getImageData(0, 0, t, i).data;
    let b = f.getImageData(0, 0, t, i).data;
    let _ = o.createImageData(t, i);
    let u = (r.color >>> 16) & 255;
    let p = (r.color >>> 8) & 255;
    let m = r.color & 255;
    let v = Math.max(0, Math.min(255, r.strength));
    let w = Math.max(0, Math.min(1, r.alpha));
    for (let I = 0; I < l.length; I += 4) {
      let C = l[I + 3] / 255;
      let W = b[I + 3] / 255;
      let R = w * Math.max(0, Math.min(1, (r.inner ? 1 - W : W) * v));
      let k = R * (r.inner ? C : 1 - C);
      let S = r.knockout ? 0 : C * (r.inner ? 1 - R : 1);
      let z = k + S;
      if (z > 0) {
        _.data[I] = (u * k + l[I] * S) / z;
        _.data[I + 1] = (p * k + l[I + 1] * S) / z;
        _.data[I + 2] = (m * k + l[I + 2] * S) / z;
        _.data[I + 3] = z * 255;
      }
    }
    o.putImageData(_, 0, 0);
    return s;
  }
  isIdentityColorTransform(e) {
    return (
      e.redMultiplier === 1 &&
      e.greenMultiplier === 1 &&
      e.blueMultiplier === 1 &&
      e.alphaMultiplier === 1 &&
      e.redOffset === 0 &&
      e.greenOffset === 0 &&
      e.blueOffset === 0 &&
      e.alphaOffset === 0
    );
  }
  isAlphaOnlyColorTransform(e) {
    return (
      e.redMultiplier === 1 &&
      e.greenMultiplier === 1 &&
      e.blueMultiplier === 1 &&
      e.redOffset === 0 &&
      e.greenOffset === 0 &&
      e.blueOffset === 0 &&
      e.alphaOffset === 0
    );
  }
  isSolidTintColorTransform(e) {
    return e.redMultiplier === 0 && e.greenMultiplier === 0 && e.blueMultiplier === 0 && e.alphaOffset === 0;
  }
  flushPixelsToCanvas() {
    if (!this._pixelsDirty || this._context == null || this._surfaceCanvas == null) return;
    let e = this.getSurfaceImageData();
    if (e == null) throw new Error("BitmapData surface image data is unavailable.");
    let r = this._pixelDirtyLeft;
    let t = this._pixelDirtyTop;
    let i = this._pixelDirtyRight - r;
    let s = this._pixelDirtyBottom - t;
    if (i <= 0 || s <= 0) {
      this.clearPixelDirtyBounds();
      this._pixelsDirty = false;
      return;
    }
    this._context.putImageData(e, 0, 0, r, t, i, s);
    this._pixelsDirty = false;
    this._canvasDirty = false;
    this._textureDirty = true;
    this.clearPixelDirtyBounds();
    this.clearCanvasDirtyBounds();
  }
  readCanvasIntoPixels() {
    if (this._context == null || !this._canvasDirty) return;
    let e = this._canvasDirtyLeft;
    let r = this._canvasDirtyTop;
    let t = this._canvasDirtyRight - e;
    let i = this._canvasDirtyBottom - r;
    if (t <= 0 || i <= 0) {
      this.clearCanvasDirtyBounds();
      this._canvasDirty = false;
      return;
    }
    let s = this._context.getImageData(e, r, t, i);
    let o = new Uint32Array(s.data.buffer);
    if (e === 0 && r === 0 && t === this.width && i === this.height) {
      if (this._pixels === BitmapData.EMPTY_PIXELS) {
        this._pixels = o;
      } else {
        this._pixels.set(o);
      }
    } else {
      this.ensurePixelsAllocated();
      for (let d = 0; d < i; d++) {
        let c = d * t;
        let f = (r + d) * this.width + e;
        this._pixels.set(o.subarray(c, c + t), f);
      }
    }
    this._canvasDirty = false;
    this.clearCanvasDirtyBounds();
  }
  updateTextureSource() {
    if (!(!this._textureDirty || this._surfaceTexture === Texture.EMPTY)) {
      this._surfaceTexture.source.update();
      this._textureDirty = false;
    }
  }
  syncPixelsFromCanvas() {
    if (this._canvasDirty) {
      this.readCanvasIntoPixels();
    } else {
      this.ensurePixelsAllocated();
    }
  }
  ensurePixelsAllocated() {
    if (this._pixels === BitmapData.EMPTY_PIXELS && !this._isDisposed) {
      this._pixels = new Uint32Array(this.width * this.height);
      if (this._fillPixel !== 0) {
        this._pixels.fill(this._fillPixel);
      }
    }
  }
  getSurfaceImageData() {
    return this._context == null
      ? null
      : this._surfaceImageData != null
        ? this._surfaceImageData
        : ((this._surfaceImageData = new ImageData(
            new Uint8ClampedArray(this._pixels.buffer, this._pixels.byteOffset, this._pixels.byteLength),
            this.width,
            this.height,
          )),
          this._surfaceImageData);
  }
  applyColorMatrixFilter(e, r, t, i) {
    this.syncPixelsFromCanvas();
    e.syncPixelsFromCanvas();
    let s = Math.max(0, r.x | 0);
    let o = Math.max(0, r.y | 0);
    let d = t.x | 0;
    let c = t.y | 0;
    let f = Math.max(0, r.width | 0);
    let l = Math.max(0, r.height | 0);
    if (f <= 0 || l <= 0) return;
    if (d < 0) {
      let _ = -d;
      s += _;
      f -= _;
      d = 0;
    }
    if (c < 0) {
      let _ = -c;
      o += _;
      l -= _;
      c = 0;
    }
    f = Math.min(f, e.width - s, this.width - d);
    l = Math.min(l, e.height - o, this.height - c);
    if (f <= 0 || l <= 0) return;
    let b = i.matrix;
    for (let _ = 0; _ < l; _++) {
      let u = (o + _) * e.width;
      let p = (c + _) * this.width;
      for (let m = 0; m < f; m++) {
        let v = e._pixels[u + s + m] ?? 0;
        let w = (v >>> 24) & 255;
        let I = (v >>> 16) & 255;
        let C = (v >>> 8) & 255;
        let W = v & 255;
        let R = clampColorChannel(W * b[0] + C * b[1] + I * b[2] + w * b[3] + b[4]);
        let k = clampColorChannel(W * b[5] + C * b[6] + I * b[7] + w * b[8] + b[9]);
        let S = clampColorChannel(W * b[10] + C * b[11] + I * b[12] + w * b[13] + b[14]);
        let z = this.transparent ? clampColorChannel(W * b[15] + C * b[16] + I * b[17] + w * b[18] + b[19]) : 255;
        this._pixels[p + d + m] = ((z << 24) | (S << 16) | (k << 8) | R) >>> 0;
      }
    }
    this.markPixelsDirty(d, c, f, l);
  }
  blendPixelOver(e, r) {
    let t = (e >>> 24) & 255;
    if (t <= 0) return this.transparent ? r : ((r & 16777215) | 4278190080) >>> 0;
    if (t >= 255 && this.transparent) return e;
    let i = this.transparent ? (r >>> 24) & 255 : 255;
    let s = t / 255;
    let o = i / 255;
    let d = s + o * (1 - s);
    if (d <= 0) return 0;
    let c = e & 255;
    let f = (e >>> 8) & 255;
    let l = (e >>> 16) & 255;
    let b = r & 255;
    let _ = (r >>> 8) & 255;
    let u = (r >>> 16) & 255;
    let p = clampColorChannel((c * s + b * o * (1 - s)) / d);
    let m = clampColorChannel((f * s + _ * o * (1 - s)) / d);
    let v = clampColorChannel((l * s + u * o * (1 - s)) / d);
    return (((this.transparent ? clampColorChannel(d * 255) : 255) << 24) | (v << 16) | (m << 8) | p) >>> 0;
  }
  writeNativePixels(e) {
    let r = this.width * this.height;
    if (e.length < r) throw new Error("BitmapData native pixel source is smaller than the destination surface.");
    this.syncPixelsFromCanvas();
    this._pixels.set(e.subarray(0, r));
    this.markAllPixelsDirty();
  }
  writeRgbaBytes(e) {
    let r = this.width * this.height;
    let t = r * 4;
    if (t <= 0) return;
    this.syncPixelsFromCanvas();
    let i = this.asAlignedByteView(e, t);
    if (i != null) {
      this._pixels.set(new Uint32Array(i.buffer, i.byteOffset, r));
      this.markAllPixelsDirty();
      return;
    }
    let s = e;
    let o = 0;
    for (let d = 0; d < r; d++) {
      let c = Number(s[o] ?? 0) & 255;
      let f = Number(s[o + 1] ?? 0) & 255;
      let l = Number(s[o + 2] ?? 0) & 255;
      let b = Number(s[o + 3] ?? 0) & 255;
      this._pixels[d] = ((b << 24) | (l << 16) | (f << 8) | c) >>> 0;
      o += 4;
    }
    this.markAllPixelsDirty();
  }
  asAlignedByteView(e, r) {
    return e instanceof Uint8Array
      ? e.byteLength >= r && e.byteOffset % 4 === 0
        ? e.subarray(0, r)
        : null
      : e instanceof Uint8ClampedArray || e instanceof Int8Array
        ? e.byteLength >= r && e.byteOffset % 4 === 0
          ? new Uint8Array(e.buffer, e.byteOffset, r)
          : null
        : ArrayBuffer.isView(e) && e.byteLength >= r && e.byteOffset % 4 === 0
          ? new Uint8Array(e.buffer, e.byteOffset, r)
          : null;
  }
  markPixelsDirty(e, r, t, i) {
    let [s, o, d, c] = this.clampDirtyBounds(e, r, t, i);
    if (!(s >= d || o >= c)) {
      this._pixelsDirty = true;
      this._canvasDirty = false;
      this._textureDirty = false;
      this.growPixelDirtyBounds(s, o, d, c);
      this.clearCanvasDirtyBounds();
    }
  }
  markPixelDirtyAt(e, r) {
    this._pixelsDirty = true;
    this._canvasDirty = false;
    this._textureDirty = false;
    if (this._pixelDirtyRight <= this._pixelDirtyLeft || this._pixelDirtyBottom <= this._pixelDirtyTop) {
      this._pixelDirtyLeft = e;
      this._pixelDirtyTop = r;
      this._pixelDirtyRight = e + 1;
      this._pixelDirtyBottom = r + 1;
    } else {
      this._pixelDirtyLeft = Math.min(this._pixelDirtyLeft, e);
      this._pixelDirtyTop = Math.min(this._pixelDirtyTop, r);
      this._pixelDirtyRight = Math.max(this._pixelDirtyRight, e + 1);
      this._pixelDirtyBottom = Math.max(this._pixelDirtyBottom, r + 1);
    }
    this.clearCanvasDirtyBounds();
  }
  markCanvasDirty(e, r, t, i) {
    let [s, o, d, c] = this.clampDirtyBounds(e, r, t, i);
    if (!(s >= d || o >= c)) {
      this._canvasDirty = true;
      this._pixelsDirty = false;
      this._textureDirty = true;
      this.growCanvasDirtyBounds(s, o, d, c);
      if (
        this._canvasDirtyLeft === 0 &&
        this._canvasDirtyTop === 0 &&
        this._canvasDirtyRight === this.width &&
        this._canvasDirtyBottom === this.height
      ) {
        this._pixels = BitmapData.EMPTY_PIXELS;
        this._surfaceImageData = null;
      }
      this.clearPixelDirtyBounds();
    }
  }
  clampDirtyBounds(e, r, t, i) {
    let s = Math.max(0, Math.floor(e));
    let o = Math.max(0, Math.floor(r));
    let d = Math.min(this.width, Math.ceil(e + t));
    let c = Math.min(this.height, Math.ceil(r + i));
    return [s, o, d, c];
  }
  growPixelDirtyBounds(e, r, t, i) {
    if (this._pixelDirtyRight <= this._pixelDirtyLeft || this._pixelDirtyBottom <= this._pixelDirtyTop) {
      this._pixelDirtyLeft = e;
      this._pixelDirtyTop = r;
      this._pixelDirtyRight = t;
      this._pixelDirtyBottom = i;
      return;
    }
    this._pixelDirtyLeft = Math.min(this._pixelDirtyLeft, e);
    this._pixelDirtyTop = Math.min(this._pixelDirtyTop, r);
    this._pixelDirtyRight = Math.max(this._pixelDirtyRight, t);
    this._pixelDirtyBottom = Math.max(this._pixelDirtyBottom, i);
  }
  growCanvasDirtyBounds(e, r, t, i) {
    if (this._canvasDirtyRight <= this._canvasDirtyLeft || this._canvasDirtyBottom <= this._canvasDirtyTop) {
      this._canvasDirtyLeft = e;
      this._canvasDirtyTop = r;
      this._canvasDirtyRight = t;
      this._canvasDirtyBottom = i;
      return;
    }
    this._canvasDirtyLeft = Math.min(this._canvasDirtyLeft, e);
    this._canvasDirtyTop = Math.min(this._canvasDirtyTop, r);
    this._canvasDirtyRight = Math.max(this._canvasDirtyRight, t);
    this._canvasDirtyBottom = Math.max(this._canvasDirtyBottom, i);
  }
  markAllPixelsDirty() {
    this._pixelsDirty = true;
    this._canvasDirty = false;
    this._textureDirty = false;
    this._pixelDirtyLeft = 0;
    this._pixelDirtyTop = 0;
    this._pixelDirtyRight = this.width;
    this._pixelDirtyBottom = this.height;
    this.clearCanvasDirtyBounds();
  }
  clearPixelDirtyBounds() {
    this._pixelDirtyLeft = 0;
    this._pixelDirtyTop = 0;
    this._pixelDirtyRight = 0;
    this._pixelDirtyBottom = 0;
  }
  clearCanvasDirtyBounds() {
    this._canvasDirtyLeft = 0;
    this._canvasDirtyTop = 0;
    this._canvasDirtyRight = 0;
    this._canvasDirtyBottom = 0;
  }
  argbToNativePixel(e) {
    let r = this.transparent ? e & 4278190080 : 4278190080;
    let t = (e >>> 16) & 255;
    let i = e & 65280;
    let s = (e & 255) << 16;
    return (r | s | i | t) >>> 0;
  }
  nativePixelToArgb(e) {
    let r = this.transparent ? e & 4278190080 : 4278190080;
    let t = (e & 255) << 16;
    let i = e & 65280;
    let s = (e >>> 16) & 255;
    return (r | t | i | s) >>> 0;
  }
  getCanvasFillStyle(e) {
    let r = this.transparent ? ((e >>> 24) & 255) / 255 : 1;
    let t = (e >>> 16) & 255;
    let i = (e >>> 8) & 255;
    let s = e & 255;
    return `rgba(${t}, ${i}, ${s}, ${r})`;
  }
};
