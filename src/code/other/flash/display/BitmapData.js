var BITMAP_DATA_BRAND = Symbol.for("habbo.flash.BitmapData");
var IS_LITTLE_ENDIAN = new Uint8Array(new Uint32Array([16909060]).buffer)[0] === 4;
var BitmapData = class BitmapData {
  static {
    __name(this, "BitmapData");
  }
  static DEFAULT_QUALITY = 2;
  static EMPTY_PIXELS = new Uint32Array(0);
  static _r65d9da87f433cd = 256;
  static _rb6657225518008 = 4096;
  static _ra63455ef9bd5ea = new Map();
  static fromRgbaBytes(e, t, r) {
    let uninitialized = BitmapData.createUninitialized(e, t, true);
    uninitialized.writeRgbaBytes(r);
    return uninitialized;
  }
  static fromNativePixels(e, t, r, a = true) {
    let uninitialized = BitmapData.createUninitialized(e, t, a);
    uninitialized.writeNativePixels(r);
    return uninitialized;
  }
  static fromTexture(e) {
    let t = extractTextureCanvas(e);
    let r = t == null ? null : getCanvasContext2d(t);
    if (t == null || r == null) throw new Error("BitmapData texture extraction requires a native renderer");
    return BitmapData.fromRgbaBytes(t.width, t.height, r.getImageData(0, 0, t.width, t.height).data);
  }
  static fromPixelWriter(e, t, r, a = true, s = 0) {
    let uninitialized = BitmapData.createUninitialized(e, t, a, s);
    uninitialized.syncPixelsFromCanvas();
    r(uninitialized._pixels, uninitialized.width, uninitialized.height);
    uninitialized.markAllPixelsDirty();
    return uninitialized;
  }
  static fromPixelWriterToCanvas(e, t, r) {
    let a = BitmapData.fromPixelWriter(e, t, r);
    if (a._context != null) {
      a.flushPixelsToCanvas();
      a.markCanvasDirty(0, 0, a.width, a.height);
    }
    return a;
  }
  static createUninitialized(e, t, r, a = 0) {
    return new BitmapData(e, t, r, a, true, false);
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
  constructor(e, t, transparent = true, a = 4294967295, s = true, o = true) {
    if (!IS_LITTLE_ENDIAN) throw new Error("BitmapData browser bridge requires a little-endian platform.");
    Object.defineProperty(this, BITMAP_DATA_BRAND, {
      value: true,
      enumerable: false,
      configurable: false,
      writable: false,
    });
    this.width = BitmapData.normalizeDimension(e);
    this.height = BitmapData.normalizeDimension(t);
    this.transparent = transparent;
    this._fillPixel = this.argbToNativePixel(a >>> 0);
    this._surfaceCanvas = createCanvasSurface(this.width, this.height);
    this._context = getCanvasContext2d(this._surfaceCanvas);
    this._surfaceTexture = this._surfaceCanvas && s ? createCanvasTexture(this._surfaceCanvas) : Texture.EMPTY;
    this._pixels = BitmapData.EMPTY_PIXELS;
    if (o && this._context != null && this._fillPixel >>> 24 === 255) {
      this._context.save();
      this._context.fillStyle = this.getCanvasFillStyle(a);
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
  setPixel(e, t, r) {
    this.setPixel32(e, t, (this.getPixel32(e, t) & 4278190080) | (r & 16777215));
  }
  threshold(e, t, r, a, s, o = 0, d = 4294967295, c = false) {
    if (e == null || t == null || r == null || a == null) throw new TypeError("Null threshold argument");
    let f;
    switch (a) {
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
    let l = t.x | 0;
    let b = t.y | 0;
    let _ = r.x | 0;
    let u = r.y | 0;
    let p = Math.max(0, -l, -_);
    let m = Math.max(0, -b, -u);
    let v = Math.min(t.width | 0, e.width - l, this.width - _);
    let w = Math.min(t.height | 0, e.height - b, this.height - u);
    let I = (s & d) >>> 0;
    let C = e === this ? e._pixels.slice() : e._pixels;
    let W = this.argbToNativePixel(o >>> 0);
    let T = 0;
    for (let i = m; i < w; i++)
      for (let j = p; j < v; j++) {
        let V = e.nativePixelToArgb(C[(b + i) * e.width + l + j]);
        let z = (u + i) * this.width + _ + j;
        if (f((V & d) >>> 0, I)) {
          this._pixels[z] = W;
          T++;
        } else {
          if (c) {
            this._pixels[z] = this.argbToNativePixel(V);
          }
        }
      }
    this.markPixelsDirty(_ + p, u + m, v - p, w - m);
    return T >>> 0;
  }
  getPixel(e, t) {
    return this.getPixel32(e, t) & 16777215;
  }
  setPixel32(e, t, r) {
    this.syncPixelsFromCanvas();
    !(e < 0 || t < 0 || e >= this.width || t >= this.height) &&
      ((this._pixels[t * this.width + e] = this.argbToNativePixel(r >>> 0)), this.markPixelDirtyAt(e, t));
  }
  getPixel32(e, t) {
    this.syncPixelsFromCanvas();
    return e < 0 || t < 0 || e >= this.width || t >= this.height
      ? 0
      : this.nativePixelToArgb(this._pixels[t * this.width + e] ?? 0);
  }
  _r64ed5dc848d7dc(e, t, r = true) {
    this.syncPixelsFromCanvas();
    let a = this.width;
    let s = this.height;
    let o = -1;
    let d = -1;
    for (let i = 0; i < this.height; i++)
      for (let j = 0; j < this.width; j++)
        if (((this.nativePixelToArgb(this._pixels[i * this.width + j]) & e) >>> 0 === t >>> 0) === r) {
          a = Math.min(a, j);
          o = Math.max(o, j);
          s = Math.min(s, i);
          d = i;
        }
    return o < a ? new FlashRectangle() : new FlashRectangle(a, s, o - a + 1, d - s + 1);
  }
  getVector(e) {
    this.syncPixelsFromCanvas();
    let t = Math.max(0, Math.floor(e.x));
    let r = Math.max(0, Math.floor(e.y));
    let a = Math.min(this.width, Math.ceil(e.right));
    let s = Math.min(this.height, Math.ceil(e.bottom));
    if (t >= a || r >= s) return [];
    let o = a - t;
    let uint32Array = new Uint32Array((s - r) * o);
    let c = 0;
    for (let i = r; i < s; i++) {
      let l = i * this.width + t;
      let b = l + o;
      uint32Array.set(this._pixels.subarray(l, b), c);
      c += o;
    }
    return Array.from(uint32Array, (f) => this.nativePixelToArgb(f >>> 0));
  }
  setVector(e, t) {
    this.syncPixelsFromCanvas();
    let r = Math.max(0, Math.floor(e.x));
    let a = Math.max(0, Math.floor(e.y));
    let s = Math.min(this.width, Math.ceil(e.right));
    let o = Math.min(this.height, Math.ceil(e.bottom));
    if (r >= s || a >= o) return;
    let d = Uint32Array.from(t, (l) => this.argbToNativePixel(Number(l ?? 0) >>> 0));
    let c = s - r;
    let f = 0;
    for (let i = a; i < o; i++) {
      let b = i * this.width + r;
      let _ = d.subarray(f, f + c);
      this._pixels.set(_, b);
      f += c;
    }
    this.markPixelsDirty(r, a, s - r, o - a);
  }
  getPixels(e) {
    let byteArray = new ByteArray();
    for (let r of this.getVector(e)) byteArray.writeUnsignedInt(r);
    byteArray.position = 0;
    return byteArray;
  }
  setPixels(e, t) {
    let r = e.intersection(this.rect);
    let a = Math.max(0, Math.ceil(r.right) - Math.floor(r.x)) * Math.max(0, Math.ceil(r.bottom) - Math.floor(r.y));
    if (t.bytesAvailable < a * 4) throw new RangeError("Insufficient pixel data.");
    let uint32Array = new Uint32Array(a);
    for (let i = 0; i < a; i++) uint32Array[i] = t.readUnsignedInt();
    this.setVector(r, uint32Array);
  }
  clone() {
    if (this._pixels === BitmapData.EMPTY_PIXELS && !this._canvasDirty && !this._isDisposed)
      return new BitmapData(this.width, this.height, this.transparent, this.nativePixelToArgb(this._fillPixel));
    this.syncPixelsFromCanvas();
    let bitmapData = new BitmapData(this.width, this.height, this.transparent, 0);
    bitmapData.syncPixelsFromCanvas();
    bitmapData._pixels.set(this._pixels);
    bitmapData.markPixelsDirty(0, 0, bitmapData.width, bitmapData.height);
    return bitmapData;
  }
  hitTest(e, t, r) {
    let a = Math.floor(r.x - e.x);
    let s = Math.floor(r.y - e.y);
    return a < 0 || s < 0 || a >= this.width || s >= this.height
      ? false
      : this.transparent
        ? ((this.getPixel32(a, s) >>> 24) & 255) >= (t & 255)
        : true;
  }
  createAlphaHitMask(e = 128) {
    this.syncPixelsFromCanvas();
    let t = Math.max(0, Math.min(255, e | 0));
    let r = this.width * this.height;
    let uint32Array = new Uint32Array(Math.ceil(r / 32));
    for (let i = 0; i < r; i++) {
      if ((((this._pixels[i] ?? 0) >>> 24) & 255) < t) continue;
      let d = i % 32;
      let c = (i / 32) | 0;
      uint32Array[c] |= 1 << d;
    }
    return uint32Array;
  }
  fillRect(e, t) {
    let r = Math.max(0, e.x | 0);
    let a = Math.max(0, e.y | 0);
    let s = Math.min(this.width, Math.ceil(e.x + e.width));
    let o = Math.min(this.height, Math.ceil(e.y + e.height));
    if (r >= s || a >= o) return;
    if (this._context != null && !this._pixelsDirty) {
      this._context.save();
      this._context.beginPath();
      this._context.rect(r, a, s - r, o - a);
      this._context.clip();
      this._context.globalCompositeOperation = "copy";
      this._context.fillStyle = this.getCanvasFillStyle(t >>> 0);
      this._context.fillRect(r, a, s - r, o - a);
      this._context.restore();
      this.markCanvasDirty(r, a, s - r, o - a);
      return;
    }
    this.syncPixelsFromCanvas();
    let d = this.argbToNativePixel(t >>> 0);
    for (let i = a; i < o; i++) {
      let f = i * this.width + r;
      let l = i * this.width + s;
      this._pixels.fill(d, f, l);
    }
    this.markPixelsDirty(r, a, s - r, o - a);
  }
  copyPixels(e, t, r, a, s, o = false) {
    let d = a == null && !o && e.transparent && !this.transparent;
    let c = Math.max(0, t.x | 0);
    let f = Math.max(0, t.y | 0);
    let l = Math.max(0, t.width | 0);
    let b = Math.max(0, t.height | 0);
    let _ = r.x | 0;
    let u = r.y | 0;
    if (l <= 0 || b <= 0) return;
    if (
      a == null &&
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
    a?.syncPixelsFromCanvas();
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
    if (a != null) {
      v = Math.min(v, a.width - I);
      w = Math.min(w, a.height - C);
    }
    if (!(v <= 0 || w <= 0)) {
      for (let i = 0; i < w; i++) {
        let T = (m + i) * e.width;
        let k = (u + i) * this.width;
        let S = a != null ? (C + i) * a.width : 0;
        for (let j = 0; j < v; j++) {
          let z = T + p + j;
          let X = k + _ + j;
          let Y = e._pixels[z] ?? 0;
          if (a != null) {
            let te = a._pixels[S + I + j] ?? 0;
            Y = (Y & 16777215) | (te & 4278190080);
          }
          this._pixels[X] = o || d ? this.blendPixelOver(Y, this._pixels[X] ?? 0) : Y;
        }
      }
      this.markPixelsDirty(_, u, v, w);
    }
  }
  copyChannel(e, t, r, a, s) {
    this.syncPixelsFromCanvas();
    e.syncPixelsFromCanvas();
    let channelShift = this.getChannelShift(a);
    let channelShift2 = this.getChannelShift(s);
    let c = Math.max(0, t.x | 0);
    let f = Math.max(0, t.y | 0);
    let l = Math.max(0, t.width | 0);
    let b = Math.max(0, t.height | 0);
    if (l <= 0 || b <= 0 || channelShift == null || channelShift2 == null) return;
    let _ = c;
    let u = f;
    let p = r.x | 0;
    let m = r.y | 0;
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
    let I = ~(255 << channelShift2);
    for (let i = 0; i < w; i++) {
      let W = (u + i) * e.width;
      let T = (m + i) * this.width;
      for (let j = 0; j < v; j++) {
        let S = W + _ + j;
        let V = T + p + j;
        let z = e._pixels[S] ?? 0;
        let X = this._pixels[V] ?? 0;
        let Y = (z >>> channelShift) & 255;
        this._pixels[V] = (X & I) | (Y << channelShift2);
      }
    }
    this.markPixelsDirty(p, m, v, w);
  }
  paletteMap(e, t, r, a, s, o, d) {
    this.syncPixelsFromCanvas();
    e.syncPixelsFromCanvas();
    let c = Math.max(0, t.x | 0);
    let f = Math.max(0, t.y | 0);
    let l = r.x | 0;
    let b = r.y | 0;
    let _ = Math.max(0, t.width | 0);
    let u = Math.max(0, t.height | 0);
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
        for (let i = 0; i < u; i++) {
          let m = (f + i) * e.width;
          let v = (b + i) * this.width;
          for (let j = 0; j < _; j++) {
            let I = e._pixels[m + c + j] ?? 0;
            let C = I & 255;
            let W = (I >>> 8) & 255;
            let T = (I >>> 16) & 255;
            let k = (I >>> 24) & 255;
            let S =
              ((a != null ? Number(a[C] ?? 0) >>> 0 : C << 16) +
                (s != null ? Number(s[W] ?? 0) >>> 0 : W << 8) +
                (o != null ? Number(o[T] ?? 0) >>> 0 : T) +
                (d != null ? Number(d[k] ?? 0) >>> 0 : k << 24)) >>>
              0;
            this._pixels[v + l + j] = this.argbToNativePixel(S);
          }
        }
        this.markPixelsDirty(l, b, _, u);
      }
    }
  }
  draw(e, t, r, a, s, o = false) {
    this.flushPixelsToCanvas();
    let context = this._context;
    let c = r != null && !this.isIdentityColorTransform(r) ? r : null;
    if (
      e instanceof TextField &&
      context != null &&
      (!a || a === BlendMode.NORMAL) &&
      (t?.a ?? 1) === 1 &&
      (t?.d ?? 1) === 1 &&
      !(t?.b ?? 0) &&
      !(t?.c ?? 0) &&
      e.drawNativeTextInto(context, t?.tx ?? 0, t?.ty ?? 0, c, s ?? null)
    ) {
      this.markCanvasDirty(t?.tx ?? 0, t?.ty ?? 0, e.width, e.height);
      return;
    }
    let f = e instanceof TextField && c != null && e.canDrawNativeDirect() ? c : null;
    let l = this.resolveDrawSource(e, f, !a || a === BlendMode.NORMAL ? t : void 0);
    let surface = l?.surface ?? null;
    let surfaceOffsetX = l?.surfaceOffsetX ?? 0;
    let surfaceOffsetY = l?.surfaceOffsetY ?? 0;
    let temporaryBitmapData = l?.temporaryBitmapData ?? null;
    let m = null;
    let v =
      surfaceOffsetX !== 0 || surfaceOffsetY !== 0
        ? new FlashMatrix(
            t?.a ?? 1,
            t?.b ?? 0,
            t?.c ?? 0,
            t?.d ?? 1,
            (t?.tx ?? 0) + (t?.a ?? 1) * surfaceOffsetX + (t?.c ?? 0) * surfaceOffsetY,
            (t?.ty ?? 0) + (t?.b ?? 0) * surfaceOffsetX + (t?.d ?? 1) * surfaceOffsetY,
          )
        : t;
    try {
      if (c != null && f == null && surface != null) {
        m = this._r63aa15931f177c(surface, c);
      }
      let surface2 = m?.surface ?? surface;
      if (context == null || surface2 == null) return;
      let I =
        c != null && f == null && this.isAlphaOnlyColorTransform(c) ? Math.max(0, Math.min(1, c.alphaMultiplier)) : 1;
      let C = this.toCanvasCompositeOperation(a);
      let W =
        e instanceof BitmapData && s == null
          ? BitmapData.computeAxisAlignedDrawRect(this.width, this.height, e.width, e.height, v)
          : null;
      let T = this.resolveSpecialBlendStrategy(a, I);
      let k = s ?? W;
      if (e instanceof BitmapData && k != null)
        switch (T.type) {
          case "native-derived":
            if (this.drawNativeDerivedBlend(surface2, v, k, T.blendMode)) return;
            break;
          case "cpu-fallback":
            if (this.drawCpuFallbackBlend(e, v, k, I, T.blendMode)) return;
            break;
        }
      if (
        e instanceof BitmapData &&
        ((s != null && this.drawAxisAlignedClipped(surface2, v, s, o, I, C)) ||
          (W != null && this.drawAxisAlignedClipped(surface2, v, W, o, I, C)))
      )
        return;
      context.save();
      context.imageSmoothingEnabled = o;
      if (s != null) {
        context.setTransform(1, 0, 0, 1, 0, 0);
        context.beginPath();
        context.rect(s.x, s.y, s.width, s.height);
        context.clip();
      }
      context.setTransform(v?.a ?? 1, v?.b ?? 0, v?.c ?? 0, v?.d ?? 1, v?.tx ?? 0, v?.ty ?? 0);
      context.globalAlpha = I;
      context.globalCompositeOperation = C;
      context.drawImage(surface2, 0, 0);
      context.restore();
      if (s != null) {
        this.markCanvasDirty(s.x, s.y, s.width, s.height);
      } else {
        this.markCanvasDirty(0, 0, this.width, this.height);
      }
    } finally {
      if (m != null) {
        BitmapData._r58f6744950fc63(m);
      }
      temporaryBitmapData?.dispose();
    }
  }
  static computeAxisAlignedDrawRect(e, t, r, a, s) {
    let o = s?.a ?? 1;
    let d = s?.b ?? 0;
    let c = s?.c ?? 0;
    let f = s?.d ?? 1;
    let l = s?.tx ?? 0;
    let b = s?.ty ?? 0;
    if (d !== 0 || c !== 0 || f !== 1 || (o !== 1 && o !== -1)) return null;
    let _ = o === -1 ? l - r : l;
    let u = o === -1 ? l : l + r;
    let p = b;
    let m = b + a;
    let v = Math.max(0, _);
    let w = Math.max(0, p);
    let I = Math.min(e, u);
    let C = Math.min(t, m);
    return I <= v || C <= w ? null : new FlashRectangle(v, w, I - v, C - w);
  }
  drawNativeDerivedBlend(e, t, r, a) {
    if (r == null || this._context == null) return false;
    let s = t?.a ?? 1;
    let o = t?.b ?? 0;
    let d = t?.c ?? 0;
    let c = t?.d ?? 1;
    let f = t?.tx ?? 0;
    let l = t?.ty ?? 0;
    if (s !== 1 || o !== 0 || d !== 0 || c !== 1) return false;
    let b = Math.max(0, Math.floor(r.x));
    let _ = Math.max(0, Math.floor(r.y));
    let u = Math.max(0, Math.ceil(r.width));
    let p = Math.max(0, Math.ceil(r.height));
    let m = Math.floor(r.x - f);
    let v = Math.floor(r.y - l);
    if (u <= 0 || p <= 0) return false;
    switch (a) {
      case BlendMode.INVERT: {
        let w = this.cropSurface(e, m, v, u, p);
        if (w == null) return false;
        let tintedSurface = this.createTintedSurface(w, 16777215);
        return tintedSurface == null ? false : this.compositeSurface(tintedSurface, b, _, u, p, "difference");
      }
      default:
        return false;
    }
  }
  drawCpuFallbackBlend(e, t, r, a, s) {
    if (r == null) return false;
    let o = t?.a ?? 1;
    let d = t?.b ?? 0;
    let c = t?.c ?? 0;
    let f = t?.d ?? 1;
    let l = t?.tx ?? 0;
    let b = t?.ty ?? 0;
    if (o !== 1 || d !== 0 || c !== 0 || f !== 1) return false;
    let _ = Math.max(0, Math.floor(r.x));
    let u = Math.max(0, Math.floor(r.y));
    let p = Math.max(0, Math.ceil(r.width));
    let m = Math.max(0, Math.ceil(r.height));
    let v = Math.floor(r.x - l);
    let w = Math.floor(r.y - b);
    if (p <= 0 || m <= 0 || v < 0 || w < 0 || v + p > e.width || w + m > e.height) return false;
    this.syncPixelsFromCanvas();
    e.syncPixelsFromCanvas();
    let I = Math.max(0, Math.min(255, Math.round(a * 255)));
    for (let i = 0; i < m; i += 1) {
      let W = (w + i) * e.width;
      let T = (u + i) * this.width;
      for (let j = 0; j < p; j += 1) {
        let S = e._pixels[W + v + j] ?? 0;
        let V = (S >>> 24) & 255;
        if (V <= 0) continue;
        let z = Math.max(0, Math.min(255, Math.round((V * I) / 255)));
        if (z <= 0) continue;
        let X = T + _ + j;
        let Y = this._pixels[X] ?? 0;
        let te = (Y >>> 24) & 255;
        let J = (Y >>> 16) & 255;
        let ce = (Y >>> 8) & 255;
        let Ue = Y & 255;
        let me = Ue;
        let Ye = ce;
        let Ct = J;
        switch (s) {
          case BlendMode.SUBTRACT: {
            let pe = (S >>> 16) & 255;
            let De = (S >>> 8) & 255;
            let Oe = S & 255;
            me = clampColorChannel(Ue - Math.round((Oe * z) / 255));
            Ye = clampColorChannel(ce - Math.round((De * z) / 255));
            Ct = clampColorChannel(J - Math.round((pe * z) / 255));
            break;
          }
          case BlendMode.INVERT:
            me = Math.round((Ue * (255 - z) + (255 - Ue) * z) / 255);
            Ye = Math.round((ce * (255 - z) + (255 - ce) * z) / 255);
            Ct = Math.round((J * (255 - z) + (255 - J) * z) / 255);
            break;
        }
        let q = this.transparent ? clampColorChannel(z + Math.round((te * (255 - z)) / 255)) : 255;
        this._pixels[X] = ((q << 24) | (Ct << 16) | (Ye << 8) | me) >>> 0;
      }
    }
    this.markPixelsDirty(_, u, p, m);
    return true;
  }
  drawAxisAlignedClipped(e, t, r, a, s, o) {
    if (this._context == null) return false;
    let d = t?.a ?? 1;
    let c = t?.b ?? 0;
    let f = t?.c ?? 0;
    let l = t?.d ?? 1;
    let b = t?.tx ?? 0;
    let _ = t?.ty ?? 0;
    if (c !== 0 || f !== 0 || l !== 1 || (d !== 1 && d !== -1)) return false;
    let u = Math.max(0, Math.round(r.width));
    let p = Math.max(0, Math.round(r.height));
    if (u <= 0 || p <= 0) return false;
    let m = r.x - b;
    let v = r.y - _;
    if (d === -1) {
      m = b - r.x - r.width;
    }
    let w = Math.max(0, Math.round(e.width));
    let I = Math.max(0, Math.round(e.height));
    if (m >= 0 && v >= 0 && m + u <= w && v + p <= I) {
      this._context.save();
      this._context.imageSmoothingEnabled = a;
      this._context.beginPath();
      this._context.rect(r.x, r.y, r.width, r.height);
      this._context.clip();
      this._context.globalAlpha = s;
      this._context.globalCompositeOperation = o;
      if (d === -1) {
        this._context.setTransform(-1, 0, 0, 1, 0, 0);
        this._context.drawImage(e, m, v, u, p, -r.x - u, r.y, u, p);
      } else {
        this._context.setTransform(1, 0, 0, 1, 0, 0);
        this._context.drawImage(e, m, v, u, p, r.x, r.y, u, p);
      }
      this._context.restore();
      this.markCanvasDirty(r.x, r.y, r.width, r.height);
      return true;
    }
    let W = this.cropSurface(e, m, v, u, p);
    return W == null
      ? false
      : (this._context.save(),
        (this._context.imageSmoothingEnabled = a),
        this._context.beginPath(),
        this._context.rect(r.x, r.y, r.width, r.height),
        this._context.clip(),
        (this._context.globalAlpha = s),
        (this._context.globalCompositeOperation = o),
        d === -1
          ? (this._context.setTransform(-1, 0, 0, 1, 0, 0), this._context.drawImage(W, -r.x - u, r.y, u, p))
          : (this._context.setTransform(1, 0, 0, 1, 0, 0), this._context.drawImage(W, r.x, r.y, u, p)),
        this._context.restore(),
        this.markCanvasDirty(r.x, r.y, r.width, r.height),
        true);
  }
  resolveSpecialBlendStrategy(e, t = 1) {
    switch ((e ?? BlendMode.NORMAL).toLowerCase()) {
      case BlendMode.INVERT:
        return t === 1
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
  colorTransform(e, t) {
    if (this.isIdentityColorTransform(t)) return;
    let r = Math.max(0, Math.floor(e.x));
    let a = Math.max(0, Math.floor(e.y));
    let s = Math.min(this.width, Math.ceil(e.right));
    let o = Math.min(this.height, Math.ceil(e.bottom));
    if (!(r >= s || a >= o)) {
      this.syncPixelsFromCanvas();
      for (let i = a; i < o; i++) {
        let c = i * this.width;
        for (let j = r; j < s; j++) {
          let l = c + j;
          let b = this._pixels[l] ?? 0;
          let _ = (b >>> 24) & 255;
          let u = (b >>> 16) & 255;
          let p = (b >>> 8) & 255;
          let m = b & 255;
          let v = clampColorChannel(m * t.redMultiplier + t.redOffset);
          let w = clampColorChannel(p * t.greenMultiplier + t.greenOffset);
          let I = clampColorChannel(u * t.blueMultiplier + t.blueOffset);
          let C = this.transparent ? clampColorChannel(_ * t.alphaMultiplier + t.alphaOffset) : 255;
          this._pixels[l] = ((C << 24) | (I << 16) | (w << 8) | v) >>> 0;
        }
      }
      this.markPixelsDirty(r, a, s - r, o - a);
    }
  }
  applyFilter(e, t, r, a) {
    if (a instanceof FlashColorMatrixFilter) {
      this.applyColorMatrixFilter(e, t, r, a);
      return;
    }
    if (a instanceof BlurFilter && (a.quality === 0 || (a.blurX <= 1 && a.blurY <= 1))) {
      this.copyPixels(e, t, r);
      return;
    }
    if (
      a instanceof BlurFilter &&
      (t.x !== 0 ||
        t.y !== 0 ||
        t.width !== e.width ||
        t.height !== e.height ||
        r.x !== 0 ||
        r.y !== 0 ||
        this.width !== e.width ||
        this.height !== e.height ||
        e.transparent !== this.transparent)
    )
      throw new Error(
        "BitmapData active BlurFilter only supports full bitmaps of matching size and transparency at the origin",
      );
    this.flushPixelsToCanvas();
    e.flushPixelsToCanvas();
    if (this._context == null) {
      if (a instanceof BlurFilter) throw new Error("BitmapData BlurFilter requires a native canvas and renderer");
      return;
    }
    let syncedSurfaceCanvas = e.getSyncedSurfaceCanvas();
    let o = Math.max(0, t.width | 0);
    let d = Math.max(0, t.height | 0);
    if (syncedSurfaceCanvas == null || o <= 0 || d <= 0) return;
    let c = this.cropSurface(syncedSurfaceCanvas, Math.max(0, t.x | 0), Math.max(0, t.y | 0), o, d);
    if (c == null) return;
    let f = a instanceof BlurFilter ? blurCanvas(c, a) : (this.applyGlowFilterToSurface(c, a) ?? c);
    if (f == null) throw new Error("BitmapData BlurFilter requires an initialized native renderer");
    this._context.save();
    this._context.beginPath();
    this._context.rect(r.x, r.y, o, d);
    this._context.clip();
    this._context.globalCompositeOperation = "copy";
    if (!this.transparent) {
      this._context.fillStyle = "#000";
      this._context.fillRect(r.x, r.y, o, d);
      this._context.globalCompositeOperation = "source-over";
    }
    this._context.drawImage(f, r.x, r.y, o, d);
    this._context.restore();
    this.markCanvasDirty(r.x, r.y, o, d);
  }
  getSyncedSurfaceCanvas() {
    this.flushPixelsToCanvas();
    return this._surfaceCanvas;
  }
  resolveDrawSource(e, t, r) {
    if (e instanceof BitmapData) {
      let syncedSurfaceCanvas = e.getSyncedSurfaceCanvas();
      return syncedSurfaceCanvas != null
        ? { surface: syncedSurfaceCanvas, surfaceOffsetX: 0, surfaceOffsetY: 0, temporaryBitmapData: null }
        : null;
    }
    if (e instanceof Bitmap) {
      let syncedSurfaceCanvas = e.bitmapData?.getSyncedSurfaceCanvas() ?? null;
      return syncedSurfaceCanvas != null
        ? { surface: syncedSurfaceCanvas, surfaceOffsetX: 0, surfaceOffsetY: 0, temporaryBitmapData: null }
        : null;
    }
    if (e instanceof TextField) {
      let a = this.renderTextFieldSurface(e, t);
      return a != null ? { surface: a, surfaceOffsetX: 0, surfaceOffsetY: 0, temporaryBitmapData: null } : null;
    }
    return e instanceof DisplayObject ? this.extractDisplayObjectSurface(e, r) : null;
  }
  extractDisplayObjectSurface(e, t) {
    let extract = getApplicationRenderer()?.extract ?? null;
    let pixiContainer = e.getPixiContainer();
    if (extract == null || pixiContainer == null) return null;
    let visible = pixiContainer.visible;
    let alpha = pixiContainer.alpha;
    let renderable = pixiContainer.renderable;
    if (visible === false) {
      pixiContainer.visible = true;
    }
    if (renderable === false) {
      pixiContainer.renderable = true;
    }
    pixiContainer.alpha = 1;
    try {
      let localBounds = pixiContainer.getLocalBounds?.() ?? null;
      let f = Number.isFinite(localBounds?.x) ? (localBounds?.x ?? 0) : 0;
      let l = Number.isFinite(localBounds?.y) ? (localBounds?.y ?? 0) : 0;
      let b = Math.max(
        1,
        Math.ceil(Number.isFinite(localBounds?.width) ? (localBounds?.width ?? 1) : Math.max(1, e.width)),
      );
      let _ = Math.max(
        1,
        Math.ceil(Number.isFinite(localBounds?.height) ? (localBounds?.height ?? 1) : Math.max(1, e.height)),
      );
      if (extract.texture != null) {
        let p;
        if (
          t?.a === 1 &&
          t.d === 1 &&
          t.b === 0 &&
          t.c === 0 &&
          Number.isInteger(f + t.tx) &&
          Number.isInteger(l + t.ty) &&
          localBounds != null &&
          (b > this.width || _ > this.height) &&
          ((p = new Rectangle(-t.tx, -t.ty, this.width, this.height)),
          p.fit(
            new Rectangle(
              f,
              l,
              Math.max(1, Math.floor(localBounds.width)),
              Math.max(1, Math.floor(localBounds.height)),
            ),
          ),
          p.width <= 0 || p.height <= 0)
        )
          return null;
        let m = extract.texture({
          target: pixiContainer,
          frame: p,
          resolution: 1,
          antialias: false,
          clearColor: "#00000000",
        });
        try {
          let v = extractTextureCanvas(m);
          return v == null
            ? null
            : { surface: v, surfaceOffsetX: p?.x ?? f, surfaceOffsetY: p?.y ?? l, temporaryBitmapData: null };
        } finally {
          m.destroy(true);
        }
      }
      let u = extract.pixels?.(pixiContainer) ?? null;
      if (u != null && u.length >= b * _ * 4) {
        let p = BitmapData.fromRgbaBytes(b, _, u);
        let syncedSurfaceCanvas = p.getSyncedSurfaceCanvas();
        if (syncedSurfaceCanvas != null)
          return { surface: syncedSurfaceCanvas, surfaceOffsetX: f, surfaceOffsetY: l, temporaryBitmapData: p };
        p.dispose();
      }
      try {
        let p =
          extract.canvas?.({ target: pixiContainer, resolution: 1, antialias: false, clearColor: "#00000000" }) ?? null;
        if (p != null) return { surface: p, surfaceOffsetX: f, surfaceOffsetY: l, temporaryBitmapData: null };
      } catch {
        return null;
      }
      return null;
    } finally {
      pixiContainer.alpha = alpha;
      pixiContainer.visible = visible;
      pixiContainer.renderable = renderable;
    }
  }
  renderTextFieldSurface(e, t = null) {
    return e.renderToCanvas(t);
  }
  static applyColorTransformToSurface(e, t) {
    let r = e * t <= BitmapData._rb6657225518008 ? `${e}x${t}` : null;
    if (r != null) {
      let o = BitmapData._ra63455ef9bd5ea.get(r);
      if (o != null) {
        BitmapData._ra63455ef9bd5ea.delete(r);
        return o;
      }
    }
    let canvasSurface = createCanvasSurface(e, t);
    let canvasContext2d = getCanvasContext2d(canvasSurface);
    return canvasSurface != null && canvasContext2d != null
      ? { surface: canvasSurface, context: canvasContext2d, key: r, _rcbc176a98fca9a: false }
      : null;
  }
  static _r58f6744950fc63(e) {
    let { surface: t, key: r } = e;
    let ra63455ef9bd5ea = BitmapData._ra63455ef9bd5ea;
    if (!(r == null || ra63455ef9bd5ea.has(r))) {
      if (e._rcbc176a98fca9a) {
        let width = t.width;
        t.width = width;
        e._rcbc176a98fca9a = false;
      }
      if (ra63455ef9bd5ea.size >= BitmapData._r65d9da87f433cd) {
        let s = ra63455ef9bd5ea.keys().next();
        if (!s.done) {
          ra63455ef9bd5ea.delete(s.value);
        }
      }
      ra63455ef9bd5ea.set(r, e);
    }
  }
  _r63aa15931f177c(e, t) {
    if (this.isAlphaOnlyColorTransform(t)) return null;
    let r = Math.max(1, Math.ceil(e.width || 1));
    let a = Math.max(1, Math.ceil(e.height || 1));
    let s = BitmapData.applyColorTransformToSurface(r, a);
    if (s == null) return null;
    let { context: o } = s;
    o.clearRect(0, 0, r, a);
    o.drawImage(e, 0, 0);
    if (this.isSolidTintColorTransform(t)) {
      o.globalCompositeOperation = "source-in";
      o.fillStyle = toCssRgba(t.color, t.alphaMultiplier);
      o.fillRect(0, 0, r, a);
      o.globalCompositeOperation = "source-over";
      s._rcbc176a98fca9a = true;
      return s;
    }
    let imageData = o.getImageData(0, 0, r, a);
    let data = imageData.data;
    for (let i = 0; i < data.length; i += 4) {
      data[i] = clampColorChannel((data[i] ?? 0) * t.redMultiplier + t.redOffset);
      data[i + 1] = clampColorChannel((data[i + 1] ?? 0) * t.greenMultiplier + t.greenOffset);
      data[i + 2] = clampColorChannel((data[i + 2] ?? 0) * t.blueMultiplier + t.blueOffset);
      data[i + 3] = clampColorChannel((data[i + 3] ?? 0) * t.alphaMultiplier + t.alphaOffset);
    }
    o.putImageData(imageData, 0, 0);
    return s;
  }
  createTintedSurface(e, t, r = 1) {
    let a = Math.max(1, Math.ceil(e.width || 1));
    let s = Math.max(1, Math.ceil(e.height || 1));
    let canvasSurface = createCanvasSurface(a, s);
    let canvasContext2d = getCanvasContext2d(canvasSurface);
    return canvasSurface == null || canvasContext2d == null
      ? null
      : (canvasContext2d.clearRect(0, 0, a, s),
        canvasContext2d.drawImage(e, 0, 0),
        (canvasContext2d.globalCompositeOperation = "source-in"),
        (canvasContext2d.fillStyle = toCssRgba(t, r)),
        canvasContext2d.fillRect(0, 0, a, s),
        (canvasContext2d.globalCompositeOperation = "source-over"),
        canvasSurface);
  }
  cropSurface(e, t, r, a, s) {
    let o = Math.max(1, Math.ceil(a));
    let d = Math.max(1, Math.ceil(s));
    let canvasSurface = createCanvasSurface(o, d);
    let canvasContext2d = getCanvasContext2d(canvasSurface);
    if (canvasSurface == null || canvasContext2d == null) return null;
    canvasContext2d.clearRect(0, 0, o, d);
    let l = Math.max(0, Math.floor(t));
    let b = Math.max(0, Math.floor(r));
    let _ = Math.max(0, -Math.floor(t));
    let u = Math.max(0, -Math.floor(r));
    let p = Math.max(0, Math.min(e.width - l, o - _));
    let m = Math.max(0, Math.min(e.height - b, d - u));
    if (p > 0 && m > 0) {
      canvasContext2d.drawImage(e, l, b, p, m, _, u, p, m);
    }
    return canvasSurface;
  }
  compositeSurface(e, t, r, a, s, o) {
    return this._context == null || a <= 0 || s <= 0
      ? false
      : (this._context.save(),
        this._context.beginPath(),
        this._context.rect(t, r, a, s),
        this._context.clip(),
        (this._context.globalCompositeOperation = o),
        this._context.drawImage(e, t, r, a, s),
        this._context.restore(),
        this.markCanvasDirty(t, r, a, s),
        true);
  }
  applyGlowFilterToSurface(e, t) {
    let r = Math.max(1, Math.ceil(e.width || 1));
    let a = Math.max(1, Math.ceil(e.height || 1));
    let canvasSurface = createCanvasSurface(r, a);
    let canvasContext2d = getCanvasContext2d(canvasSurface);
    if (canvasSurface == null || canvasContext2d == null) return null;
    let d = blurCanvas(e, new BlurFilter(t.blurX, t.blurY, t.quality));
    let canvasContext2d2 = getCanvasContext2d(e);
    let f = d == null ? null : getCanvasContext2d(d);
    if (canvasContext2d2 == null || f == null) throw new Error("BitmapData GlowFilter requires a native renderer");
    let data = canvasContext2d2.getImageData(0, 0, r, a).data;
    let data2 = f.getImageData(0, 0, r, a).data;
    let imageData = canvasContext2d.createImageData(r, a);
    let u = (t.color >>> 16) & 255;
    let p = (t.color >>> 8) & 255;
    let m = t.color & 255;
    let v = Math.max(0, Math.min(255, t.strength));
    let w = Math.max(0, Math.min(1, t.alpha));
    for (let i = 0; i < data.length; i += 4) {
      let C = data[i + 3] / 255;
      let W = data2[i + 3] / 255;
      let T = w * Math.max(0, Math.min(1, (t.inner ? 1 - W : W) * v));
      let k = T * (t.inner ? C : 1 - C);
      let S = t.knockout ? 0 : C * (t.inner ? 1 - T : 1);
      let V = k + S;
      if (V > 0) {
        imageData.data[i] = (u * k + data[i] * S) / V;
        imageData.data[i + 1] = (p * k + data[i + 1] * S) / V;
        imageData.data[i + 2] = (m * k + data[i + 2] * S) / V;
        imageData.data[i + 3] = V * 255;
      }
    }
    canvasContext2d.putImageData(imageData, 0, 0);
    return canvasSurface;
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
    let surfaceImageData = this.getSurfaceImageData();
    if (surfaceImageData == null) throw new Error("BitmapData surface image data is unavailable.");
    let pixelDirtyLeft = this._pixelDirtyLeft;
    let pixelDirtyTop = this._pixelDirtyTop;
    let a = this._pixelDirtyRight - pixelDirtyLeft;
    let s = this._pixelDirtyBottom - pixelDirtyTop;
    if (a <= 0 || s <= 0) {
      this.clearPixelDirtyBounds();
      this._pixelsDirty = false;
      return;
    }
    this._context.putImageData(surfaceImageData, 0, 0, pixelDirtyLeft, pixelDirtyTop, a, s);
    this._pixelsDirty = false;
    this._canvasDirty = false;
    this._textureDirty = true;
    this.clearPixelDirtyBounds();
    this.clearCanvasDirtyBounds();
  }
  readCanvasIntoPixels() {
    if (this._context == null || !this._canvasDirty) return;
    let canvasDirtyLeft = this._canvasDirtyLeft;
    let canvasDirtyTop = this._canvasDirtyTop;
    let r = this._canvasDirtyRight - canvasDirtyLeft;
    let a = this._canvasDirtyBottom - canvasDirtyTop;
    if (r <= 0 || a <= 0) {
      this.clearCanvasDirtyBounds();
      this._canvasDirty = false;
      return;
    }
    let imageData = this._context.getImageData(canvasDirtyLeft, canvasDirtyTop, r, a);
    let uint32Array = new Uint32Array(imageData.data.buffer);
    if (canvasDirtyLeft === 0 && canvasDirtyTop === 0 && r === this.width && a === this.height) {
      if (this._pixels === BitmapData.EMPTY_PIXELS) {
        this._pixels = uint32Array;
      } else {
        this._pixels.set(uint32Array);
      }
    } else {
      this.ensurePixelsAllocated();
      for (let i = 0; i < a; i++) {
        let c = i * r;
        let f = (canvasDirtyTop + i) * this.width + canvasDirtyLeft;
        this._pixels.set(uint32Array.subarray(c, c + r), f);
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
  applyColorMatrixFilter(e, t, r, a) {
    this.syncPixelsFromCanvas();
    e.syncPixelsFromCanvas();
    let s = Math.max(0, t.x | 0);
    let o = Math.max(0, t.y | 0);
    let d = r.x | 0;
    let c = r.y | 0;
    let f = Math.max(0, t.width | 0);
    let l = Math.max(0, t.height | 0);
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
    let matrix = a.matrix;
    for (let i = 0; i < l; i++) {
      let u = (o + i) * e.width;
      let p = (c + i) * this.width;
      for (let j = 0; j < f; j++) {
        let v = e._pixels[u + s + j] ?? 0;
        let w = (v >>> 24) & 255;
        let I = (v >>> 16) & 255;
        let C = (v >>> 8) & 255;
        let W = v & 255;
        let T = clampColorChannel(W * matrix[0] + C * matrix[1] + I * matrix[2] + w * matrix[3] + matrix[4]);
        let k = clampColorChannel(W * matrix[5] + C * matrix[6] + I * matrix[7] + w * matrix[8] + matrix[9]);
        let S = clampColorChannel(W * matrix[10] + C * matrix[11] + I * matrix[12] + w * matrix[13] + matrix[14]);
        let V = this.transparent
          ? clampColorChannel(W * matrix[15] + C * matrix[16] + I * matrix[17] + w * matrix[18] + matrix[19])
          : 255;
        this._pixels[p + d + j] = ((V << 24) | (S << 16) | (k << 8) | T) >>> 0;
      }
    }
    this.markPixelsDirty(d, c, f, l);
  }
  blendPixelOver(e, t) {
    let r = (e >>> 24) & 255;
    if (r <= 0) return this.transparent ? t : ((t & 16777215) | 4278190080) >>> 0;
    if (r >= 255 && this.transparent) return e;
    let a = this.transparent ? (t >>> 24) & 255 : 255;
    let s = r / 255;
    let o = a / 255;
    let d = s + o * (1 - s);
    if (d <= 0) return 0;
    let c = e & 255;
    let f = (e >>> 8) & 255;
    let l = (e >>> 16) & 255;
    let b = t & 255;
    let _ = (t >>> 8) & 255;
    let u = (t >>> 16) & 255;
    let p = clampColorChannel((c * s + b * o * (1 - s)) / d);
    let m = clampColorChannel((f * s + _ * o * (1 - s)) / d);
    let v = clampColorChannel((l * s + u * o * (1 - s)) / d);
    return (((this.transparent ? clampColorChannel(d * 255) : 255) << 24) | (v << 16) | (m << 8) | p) >>> 0;
  }
  writeNativePixels(e) {
    let t = this.width * this.height;
    if (e.length < t) throw new Error("BitmapData native pixel source is smaller than the destination surface.");
    this.syncPixelsFromCanvas();
    this._pixels.set(e.subarray(0, t));
    this.markAllPixelsDirty();
  }
  writeRgbaBytes(e) {
    let t = this.width * this.height;
    let r = t * 4;
    if (r <= 0) return;
    this.syncPixelsFromCanvas();
    let a = this.asAlignedByteView(e, r);
    if (a != null) {
      this._pixels.set(new Uint32Array(a.buffer, a.byteOffset, t));
      this.markAllPixelsDirty();
      return;
    }
    let s = e;
    let o = 0;
    for (let i = 0; i < t; i++) {
      let c = Number(s[o] ?? 0) & 255;
      let f = Number(s[o + 1] ?? 0) & 255;
      let l = Number(s[o + 2] ?? 0) & 255;
      let b = Number(s[o + 3] ?? 0) & 255;
      this._pixels[i] = ((b << 24) | (l << 16) | (f << 8) | c) >>> 0;
      o += 4;
    }
    this.markAllPixelsDirty();
  }
  asAlignedByteView(e, t) {
    return e instanceof Uint8Array
      ? e.byteLength >= t && e.byteOffset % 4 === 0
        ? e.subarray(0, t)
        : null
      : e instanceof Uint8ClampedArray || e instanceof Int8Array
        ? e.byteLength >= t && e.byteOffset % 4 === 0
          ? new Uint8Array(e.buffer, e.byteOffset, t)
          : null
        : ArrayBuffer.isView(e) && e.byteLength >= t && e.byteOffset % 4 === 0
          ? new Uint8Array(e.buffer, e.byteOffset, t)
          : null;
  }
  markPixelsDirty(e, t, r, a) {
    let [s, o, d, c] = this.clampDirtyBounds(e, t, r, a);
    if (!(s >= d || o >= c)) {
      this._pixelsDirty = true;
      this._canvasDirty = false;
      this._textureDirty = false;
      this.growPixelDirtyBounds(s, o, d, c);
      this.clearCanvasDirtyBounds();
    }
  }
  markPixelDirtyAt(pixelDirtyLeft, pixelDirtyTop) {
    this._pixelsDirty = true;
    this._canvasDirty = false;
    this._textureDirty = false;
    if (this._pixelDirtyRight <= this._pixelDirtyLeft || this._pixelDirtyBottom <= this._pixelDirtyTop) {
      this._pixelDirtyLeft = pixelDirtyLeft;
      this._pixelDirtyTop = pixelDirtyTop;
      this._pixelDirtyRight = pixelDirtyLeft + 1;
      this._pixelDirtyBottom = pixelDirtyTop + 1;
    } else {
      this._pixelDirtyLeft = Math.min(this._pixelDirtyLeft, pixelDirtyLeft);
      this._pixelDirtyTop = Math.min(this._pixelDirtyTop, pixelDirtyTop);
      this._pixelDirtyRight = Math.max(this._pixelDirtyRight, pixelDirtyLeft + 1);
      this._pixelDirtyBottom = Math.max(this._pixelDirtyBottom, pixelDirtyTop + 1);
    }
    this.clearCanvasDirtyBounds();
  }
  markCanvasDirty(e, t, r, a) {
    let [s, o, d, c] = this.clampDirtyBounds(e, t, r, a);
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
  clampDirtyBounds(e, t, r, a) {
    let s = Math.max(0, Math.floor(e));
    let o = Math.max(0, Math.floor(t));
    let d = Math.min(this.width, Math.ceil(e + r));
    let c = Math.min(this.height, Math.ceil(t + a));
    return [s, o, d, c];
  }
  growPixelDirtyBounds(pixelDirtyLeft, pixelDirtyTop, pixelDirtyRight, pixelDirtyBottom) {
    if (this._pixelDirtyRight <= this._pixelDirtyLeft || this._pixelDirtyBottom <= this._pixelDirtyTop) {
      this._pixelDirtyLeft = pixelDirtyLeft;
      this._pixelDirtyTop = pixelDirtyTop;
      this._pixelDirtyRight = pixelDirtyRight;
      this._pixelDirtyBottom = pixelDirtyBottom;
      return;
    }
    this._pixelDirtyLeft = Math.min(this._pixelDirtyLeft, pixelDirtyLeft);
    this._pixelDirtyTop = Math.min(this._pixelDirtyTop, pixelDirtyTop);
    this._pixelDirtyRight = Math.max(this._pixelDirtyRight, pixelDirtyRight);
    this._pixelDirtyBottom = Math.max(this._pixelDirtyBottom, pixelDirtyBottom);
  }
  growCanvasDirtyBounds(canvasDirtyLeft, canvasDirtyTop, canvasDirtyRight, canvasDirtyBottom) {
    if (this._canvasDirtyRight <= this._canvasDirtyLeft || this._canvasDirtyBottom <= this._canvasDirtyTop) {
      this._canvasDirtyLeft = canvasDirtyLeft;
      this._canvasDirtyTop = canvasDirtyTop;
      this._canvasDirtyRight = canvasDirtyRight;
      this._canvasDirtyBottom = canvasDirtyBottom;
      return;
    }
    this._canvasDirtyLeft = Math.min(this._canvasDirtyLeft, canvasDirtyLeft);
    this._canvasDirtyTop = Math.min(this._canvasDirtyTop, canvasDirtyTop);
    this._canvasDirtyRight = Math.max(this._canvasDirtyRight, canvasDirtyRight);
    this._canvasDirtyBottom = Math.max(this._canvasDirtyBottom, canvasDirtyBottom);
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
    let t = this.transparent ? e & 4278190080 : 4278190080;
    let r = (e >>> 16) & 255;
    let a = e & 65280;
    let s = (e & 255) << 16;
    return (t | s | a | r) >>> 0;
  }
  nativePixelToArgb(e) {
    let t = this.transparent ? e & 4278190080 : 4278190080;
    let r = (e & 255) << 16;
    let a = e & 65280;
    let s = (e >>> 16) & 255;
    return (t | r | a | s) >>> 0;
  }
  getCanvasFillStyle(e) {
    let t = this.transparent ? ((e >>> 24) & 255) / 255 : 1;
    let r = (e >>> 16) & 255;
    let a = (e >>> 8) & 255;
    let s = e & 255;
    return `rgba(${r}, ${a}, ${s}, ${t})`;
  }
};
