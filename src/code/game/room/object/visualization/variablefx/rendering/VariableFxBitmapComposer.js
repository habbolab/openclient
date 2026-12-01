var VariableFxBitmapComposer = class VariableFxBitmapComposer {
  constructor(e) {
    this._bitmapData = e;
  }
  static {
    __name(this, "VariableFxBitmapComposer");
  }
  get bitmapData() {
    return this._bitmapData;
  }
  clear(e) {
    this.fillRect(0, 0, this._bitmapData.width, this._bitmapData.height, e);
  }
  fillRect(e, t, r, a, s) {
    let o = this.getTargetBounds(e, t, r, a);
    if (!(o.left >= o.right || o.top >= o.bottom)) {
      this._bitmapData.fillRect(new FlashRectangle(o.left, o.top, o.right - o.left, o.bottom - o.top), s);
    }
  }
  drawLayer(e, t, r, a = BlendMode.NORMAL, s = 255, o = null) {
    this.drawBitmap(e, t, r, a, s, o);
  }
  drawTintedLayer(e, t, r, a, s = BlendMode.NORMAL, o = 255, d = null) {
    this._bitmapData.draw(
      e,
      new FlashMatrix(1, 0, 0, 1, t | 0, r | 0),
      this.createTintColorTransform(a, o),
      s,
      this.createClipRectangle(d),
      false,
    );
  }
  drawMaskedLayer(e, t, r, a, s, o, d, c, f = null) {
    let l = this.getTargetBounds(r, a, e.width, e.height, f);
    let b = r | 0;
    let _ = a | 0;
    let u = s | 0;
    let p = o | 0;
    let m = {
      left: Math.max(l.left, u),
      top: Math.max(l.top, p),
      right: Math.min(l.right, u + t.width),
      bottom: Math.min(l.bottom, p + t.height),
    };
    let v = m.right - m.left;
    let w = m.bottom - m.top;
    if (v <= 0 || w <= 0) return;
    let I = new BitmapData(v, w, true, 0);
    let C = new BitmapData(v, w, true, 0);
    let E = new BitmapData(v, w, true, 0);
    let R = new FlashRectangle(0, 0, v, w);
    let k = new FlashPoint(0, 0);
    try {
      I.draw(e, new FlashMatrix(1, 0, 0, 1, b - m.left, _ - m.top), null, BlendMode.NORMAL, R, false);
      C.copyChannel(
        t,
        new FlashRectangle(m.left - u, m.top - p, v, w),
        k,
        BitmapDataChannel.RED,
        BitmapDataChannel.ALPHA,
      );
      E.copyPixels(I, R, k, C, k);
      this.drawBitmap(E, m.left, m.top, d, c);
    } finally {
      I.dispose();
      C.dispose();
      E.dispose();
    }
  }
  drawThreeSlice(e, t, r, a, s, o, d, c, f = null, l = null) {
    let b = Math.max(0, t | 0);
    let _ = Math.max(0, r | 0);
    let u = Math.max(0, a | 0);
    let p = Math.max(0, e.width - b - _);
    let m = Math.max(0, u - b - _);
    let v = l == null ? this.createAlphaColorTransform(c) : this.createTintColorTransform(l >>> 0, c);
    this.drawSourceRegionWithTransform(e, 0, 0, Math.min(b, u), e.height, s, o, d, f, v);
    if (p > 0 && m > 0) {
      this.drawScaledHorizontalRegion(e, b, p, e.height, s + b, o, m, d, c, f, v);
    }
    let w = Math.min(_, Math.max(0, u - b - m));
    if (w > 0) {
      this.drawSourceRegionWithTransform(e, e.width - w, 0, w, e.height, s + u - w, o, d, f, v);
    }
  }
  drawRepeatedThreeSlice(e, t, r, a, s, o, d, c, f = null) {
    let l = Math.max(0, t | 0);
    let b = Math.max(0, r | 0);
    let _ = Math.max(0, a | 0);
    let u = Math.max(0, e.width - l - b);
    let p = Math.max(0, _ - l - b);
    this.drawSourceRegion(e, 0, 0, Math.min(l, _), e.height, s, o, d, c, f);
    if (u > 0 && p > 0) {
      this.drawTiledChunk(e, new VariableFxClipRect(l, 0, u, e.height), s + l, o, p, e.height, d, c, f);
    }
    let m = Math.min(b, Math.max(0, _ - l - p));
    if (m > 0) {
      this.drawSourceRegion(e, e.width - m, 0, m, e.height, s + _ - m, o, d, c, f);
    }
  }
  drawTiledChunk(e, t, r, a, s, o, d, c, f = null) {
    let l = t.x | 0;
    let b = t.y | 0;
    let _ = Math.max(0, t.width | 0);
    let u = Math.max(0, t.height | 0);
    let p = r | 0;
    let m = a | 0;
    let v = this.getTargetBounds(p, m, Math.max(0, s | 0), Math.max(0, o | 0), f);
    if (_ <= 0 || u <= 0 || v.left >= v.right || v.top >= v.bottom) return;
    let w = p + Math.floor((v.left - p) / _) * _;
    let I = m + Math.floor((v.top - m) / u) * u;
    let C = this.boundsToClipRect(v);
    for (let E = I; E < v.bottom; E += u)
      for (let R = w; R < v.right; R += _) this.drawSourceRegion(e, l, b, _, u, R, E, d, c, C);
  }
  drawSourceRegion(e, t, r, a, s, o, d, c, f, l = null, b = null) {
    this.drawSourceRegionWithTransform(e, t, r, a, s, o, d, c, l, this.composeColorTransformWithOpacity(b, f));
  }
  drawBitmap(e, t, r, a, s, o = null) {
    let d = VariableFxBitmapComposer.clampOpacity(s);
    let c = this.createClipRectangle(o);
    if (!(d <= 0 || (c != null && (c.width <= 0 || c.height <= 0)))) {
      this._bitmapData.draw(
        e,
        new FlashMatrix(1, 0, 0, 1, t | 0, r | 0),
        d >= 255 ? null : new ColorTransform(1, 1, 1, d / 255),
        a,
        c,
        false,
      );
    }
  }
  drawSourceRegionWithTransform(e, t, r, a, s, o, d, c, f, l) {
    let b = t | 0;
    let _ = r | 0;
    let u = o | 0;
    let p = d | 0;
    let m = this.getTargetBounds(u, p, a, s, f);
    let v = this.createClipRectangle(this.boundsToClipRect(m));
    if (!(v == null || v.width <= 0 || v.height <= 0 || a <= 0 || s <= 0)) {
      this._bitmapData.draw(e, new FlashMatrix(1, 0, 0, 1, u - b, p - _), l, c, v, false);
    }
  }
  drawScaledHorizontalRegion(e, t, r, a, s, o, d, c, f, l, b) {
    let _ = t | 0;
    let u = r | 0;
    let p = a | 0;
    let m = d | 0;
    let v = s | 0;
    let w = o | 0;
    let I = u <= 0 ? 1 : m / u;
    let C = this.getTargetBounds(v, w, m, p, l);
    let E = this.createClipRectangle(this.boundsToClipRect(C));
    if (!(E == null || E.width <= 0 || E.height <= 0 || u <= 0 || p <= 0 || m <= 0)) {
      this._bitmapData.draw(e, new FlashMatrix(I, 0, 0, 1, v - _ * I, w), b, c, E, false);
    }
  }
  createAlphaColorTransform(e) {
    let t = VariableFxBitmapComposer.clampOpacity(e);
    return t >= 255 ? null : new ColorTransform(1, 1, 1, t / 255);
  }
  composeColorTransformWithOpacity(e, t) {
    let r = VariableFxBitmapComposer.clampOpacity(t);
    if (e == null) return this.createAlphaColorTransform(r);
    let a = r / 255;
    return new ColorTransform(
      e.redMultiplier,
      e.greenMultiplier,
      e.blueMultiplier,
      e.alphaMultiplier * a,
      e.redOffset,
      e.greenOffset,
      e.blueOffset,
      e.alphaOffset * a,
    );
  }
  createClipRectangle(e) {
    return e == null ? null : new FlashRectangle(e.x | 0, e.y | 0, Math.max(0, e.width | 0), Math.max(0, e.height | 0));
  }
  createTintColorTransform(e, t) {
    let r = VariableFxBitmapComposer.clampOpacity(t);
    let a = (e >>> 24) & 255;
    let s = (e >>> 16) & 255;
    let o = (e >>> 8) & 255;
    let d = e & 255;
    return new ColorTransform(s / 255, o / 255, d / 255, (a * r) / 65025);
  }
  boundsToClipRect(e) {
    return new VariableFxClipRect(e.left, e.top, e.right - e.left, e.bottom - e.top);
  }
  getTargetBounds(e, t, r, a, s = null) {
    let o = e | 0;
    let d = t | 0;
    let c = Math.max(0, o);
    let f = Math.max(0, d);
    let l = Math.min(this._bitmapData.width, o + Math.max(0, r | 0));
    let b = Math.min(this._bitmapData.height, d + Math.max(0, a | 0));
    if (s != null) {
      let _ = s.x | 0;
      let u = s.y | 0;
      c = Math.max(c, _);
      f = Math.max(f, u);
      l = Math.min(l, _ + Math.max(0, s.width | 0));
      b = Math.min(b, u + Math.max(0, s.height | 0));
    }
    return { left: c, top: f, right: Math.max(c, l), bottom: Math.max(f, b) };
  }
  static clampOpacity(e) {
    return e <= 0 ? 0 : e >= 255 ? 255 : e;
  }
};
