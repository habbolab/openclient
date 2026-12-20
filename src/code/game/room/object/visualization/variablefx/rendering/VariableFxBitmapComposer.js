var VariableFxBitmapComposer = class VariableFxBitmapComposer {
  constructor(bitmapData) {
    this._bitmapData = bitmapData;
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
    let targetBounds = this.getTargetBounds(e, t, r, a);
    if (!(targetBounds.left >= targetBounds.right || targetBounds.top >= targetBounds.bottom)) {
      this._bitmapData.fillRect(
        new FlashRectangle(
          targetBounds.left,
          targetBounds.top,
          targetBounds.right - targetBounds.left,
          targetBounds.bottom - targetBounds.top,
        ),
        s,
      );
    }
  }
  drawLayer(bitmapData, t, r, a = BlendMode.NORMAL, s = 255, variableFxClipRect = null) {
    this.drawBitmap(bitmapData, t, r, a, s, variableFxClipRect);
  }
  drawTintedLayer(bitmapData, t, r, a, s = BlendMode.NORMAL, o = 255, variableFxClipRect = null) {
    this._bitmapData.draw(
      bitmapData,
      new FlashMatrix(1, 0, 0, 1, t | 0, r | 0),
      this.createTintColorTransform(a, o),
      s,
      this.createClipRectangle(variableFxClipRect),
      false,
    );
  }
  drawMaskedLayer(e, t, r, a, s, o, d, c, variableFxClipRect = null) {
    let targetBounds = this.getTargetBounds(r, a, e.width, e.height, variableFxClipRect);
    let b = r | 0;
    let _ = a | 0;
    let u = s | 0;
    let p = o | 0;
    let m = {
      left: Math.max(targetBounds.left, u),
      top: Math.max(targetBounds.top, p),
      right: Math.min(targetBounds.right, u + t.width),
      bottom: Math.min(targetBounds.bottom, p + t.height),
    };
    let v = m.right - m.left;
    let w = m.bottom - m.top;
    if (v <= 0 || w <= 0) return;
    let bitmapData = new BitmapData(v, w, true, 0);
    let bitmapData2 = new BitmapData(v, w, true, 0);
    let bitmapData3 = new BitmapData(v, w, true, 0);
    let flashRectangle = new FlashRectangle(0, 0, v, w);
    let flashPoint = new FlashPoint(0, 0);
    try {
      bitmapData.draw(
        e,
        new FlashMatrix(1, 0, 0, 1, b - m.left, _ - m.top),
        null,
        BlendMode.NORMAL,
        flashRectangle,
        false,
      );
      bitmapData2.copyChannel(
        t,
        new FlashRectangle(m.left - u, m.top - p, v, w),
        flashPoint,
        BitmapDataChannel.RED,
        BitmapDataChannel.ALPHA,
      );
      bitmapData3.copyPixels(bitmapData, flashRectangle, flashPoint, bitmapData2, flashPoint);
      this.drawBitmap(bitmapData3, m.left, m.top, d, c);
    } finally {
      bitmapData.dispose();
      bitmapData2.dispose();
      bitmapData3.dispose();
    }
  }
  drawThreeSlice(bitmapData, t, r, a, s, o, d, c, variableFxClipRect = null, l = null) {
    let b = Math.max(0, t | 0);
    let _ = Math.max(0, r | 0);
    let u = Math.max(0, a | 0);
    let p = Math.max(0, bitmapData.width - b - _);
    let m = Math.max(0, u - b - _);
    let v = l == null ? this.createAlphaColorTransform(c) : this.createTintColorTransform(l >>> 0, c);
    this.drawSourceRegionWithTransform(
      bitmapData,
      0,
      0,
      Math.min(b, u),
      bitmapData.height,
      s,
      o,
      d,
      variableFxClipRect,
      v,
    );
    if (p > 0 && m > 0) {
      this.drawScaledHorizontalRegion(bitmapData, b, p, bitmapData.height, s + b, o, m, d, c, variableFxClipRect, v);
    }
    let w = Math.min(_, Math.max(0, u - b - m));
    if (w > 0) {
      this.drawSourceRegionWithTransform(
        bitmapData,
        bitmapData.width - w,
        0,
        w,
        bitmapData.height,
        s + u - w,
        o,
        d,
        variableFxClipRect,
        v,
      );
    }
  }
  drawRepeatedThreeSlice(bitmapData, t, r, a, s, o, d, c, variableFxClipRect = null) {
    let l = Math.max(0, t | 0);
    let b = Math.max(0, r | 0);
    let _ = Math.max(0, a | 0);
    let u = Math.max(0, bitmapData.width - l - b);
    let p = Math.max(0, _ - l - b);
    this.drawSourceRegion(bitmapData, 0, 0, Math.min(l, _), bitmapData.height, s, o, d, c, variableFxClipRect);
    if (u > 0 && p > 0) {
      this.drawTiledChunk(
        bitmapData,
        new VariableFxClipRect(l, 0, u, bitmapData.height),
        s + l,
        o,
        p,
        bitmapData.height,
        d,
        c,
        variableFxClipRect,
      );
    }
    let m = Math.min(b, Math.max(0, _ - l - p));
    if (m > 0) {
      this.drawSourceRegion(
        bitmapData,
        bitmapData.width - m,
        0,
        m,
        bitmapData.height,
        s + _ - m,
        o,
        d,
        c,
        variableFxClipRect,
      );
    }
  }
  drawTiledChunk(bitmapData, t, r, a, s, o, d, c, f = null) {
    let l = t.x | 0;
    let b = t.y | 0;
    let _ = Math.max(0, t.width | 0);
    let u = Math.max(0, t.height | 0);
    let p = r | 0;
    let m = a | 0;
    let targetBounds = this.getTargetBounds(p, m, Math.max(0, s | 0), Math.max(0, o | 0), f);
    if (_ <= 0 || u <= 0 || targetBounds.left >= targetBounds.right || targetBounds.top >= targetBounds.bottom) return;
    let w = p + Math.floor((targetBounds.left - p) / _) * _;
    let I = m + Math.floor((targetBounds.top - m) / u) * u;
    let C = this.boundsToClipRect(targetBounds);
    for (let i = I; i < targetBounds.bottom; i += u)
      for (let j = w; j < targetBounds.right; j += _) this.drawSourceRegion(bitmapData, l, b, _, u, j, i, d, c, C);
  }
  drawSourceRegion(bitmapData, t, r, a, s, o, d, c, f, variableFxClipRect = null, colorTransform = null) {
    this.drawSourceRegionWithTransform(
      bitmapData,
      t,
      r,
      a,
      s,
      o,
      d,
      c,
      variableFxClipRect,
      this.composeColorTransformWithOpacity(colorTransform, f),
    );
  }
  drawBitmap(bitmapData, t, r, a, s, variableFxClipRect = null) {
    let d = VariableFxBitmapComposer.clampOpacity(s);
    let clipRectangle = this.createClipRectangle(variableFxClipRect);
    if (!(d <= 0 || (clipRectangle != null && (clipRectangle.width <= 0 || clipRectangle.height <= 0)))) {
      this._bitmapData.draw(
        bitmapData,
        new FlashMatrix(1, 0, 0, 1, t | 0, r | 0),
        d >= 255 ? null : new ColorTransform(1, 1, 1, d / 255),
        a,
        clipRectangle,
        false,
      );
    }
  }
  drawSourceRegionWithTransform(bitmapData, t, r, a, s, o, d, c, variableFxClipRect, colorTransform) {
    let b = t | 0;
    let _ = r | 0;
    let u = o | 0;
    let p = d | 0;
    let targetBounds = this.getTargetBounds(u, p, a, s, variableFxClipRect);
    let clipRectangle = this.createClipRectangle(this.boundsToClipRect(targetBounds));
    if (!(clipRectangle == null || clipRectangle.width <= 0 || clipRectangle.height <= 0 || a <= 0 || s <= 0)) {
      this._bitmapData.draw(
        bitmapData,
        new FlashMatrix(1, 0, 0, 1, u - b, p - _),
        colorTransform,
        c,
        clipRectangle,
        false,
      );
    }
  }
  drawScaledHorizontalRegion(bitmapData, t, r, a, s, o, d, c, f, variableFxClipRect, colorTransform) {
    let _ = t | 0;
    let u = r | 0;
    let p = a | 0;
    let m = d | 0;
    let v = s | 0;
    let w = o | 0;
    let I = u <= 0 ? 1 : m / u;
    let targetBounds = this.getTargetBounds(v, w, m, p, variableFxClipRect);
    let clipRectangle = this.createClipRectangle(this.boundsToClipRect(targetBounds));
    if (!(
      clipRectangle == null ||
      clipRectangle.width <= 0 ||
      clipRectangle.height <= 0 ||
      u <= 0 ||
      p <= 0 ||
      m <= 0
    )) {
      this._bitmapData.draw(
        bitmapData,
        new FlashMatrix(I, 0, 0, 1, v - _ * I, w),
        colorTransform,
        c,
        clipRectangle,
        false,
      );
    }
  }
  createAlphaColorTransform(e) {
    let t = VariableFxBitmapComposer.clampOpacity(e);
    return t >= 255 ? null : new ColorTransform(1, 1, 1, t / 255);
  }
  composeColorTransformWithOpacity(colorTransform, t) {
    let r = VariableFxBitmapComposer.clampOpacity(t);
    if (colorTransform == null) return this.createAlphaColorTransform(r);
    let a = r / 255;
    return new ColorTransform(
      colorTransform.redMultiplier,
      colorTransform.greenMultiplier,
      colorTransform.blueMultiplier,
      colorTransform.alphaMultiplier * a,
      colorTransform.redOffset,
      colorTransform.greenOffset,
      colorTransform.blueOffset,
      colorTransform.alphaOffset * a,
    );
  }
  createClipRectangle(variableFxClipRect) {
    return variableFxClipRect == null
      ? null
      : new FlashRectangle(
          variableFxClipRect.x | 0,
          variableFxClipRect.y | 0,
          Math.max(0, variableFxClipRect.width | 0),
          Math.max(0, variableFxClipRect.height | 0),
        );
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
  getTargetBounds(e, t, r, a, variableFxClipRect = null) {
    let o = e | 0;
    let d = t | 0;
    let c = Math.max(0, o);
    let f = Math.max(0, d);
    let l = Math.min(this._bitmapData.width, o + Math.max(0, r | 0));
    let b = Math.min(this._bitmapData.height, d + Math.max(0, a | 0));
    if (variableFxClipRect != null) {
      let _ = variableFxClipRect.x | 0;
      let u = variableFxClipRect.y | 0;
      c = Math.max(c, _);
      f = Math.max(f, u);
      l = Math.min(l, _ + Math.max(0, variableFxClipRect.width | 0));
      b = Math.min(b, u + Math.max(0, variableFxClipRect.height | 0));
    }
    return { left: c, top: f, right: Math.max(c, l), bottom: Math.max(f, b) };
  }
  static clampOpacity(e) {
    return e <= 0 ? 0 : e >= 255 ? 255 : e;
  }
};
