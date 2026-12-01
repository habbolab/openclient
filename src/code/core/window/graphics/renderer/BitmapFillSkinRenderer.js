var BitmapFillSkinRenderer = class BitmapFillSkinRenderer extends SkinRenderer {
  static {
    __name(this, "BitmapFillSkinRenderer");
  }
  static R = 0.212671;
  static G = 0.71516;
  static B = 0.072169;
  static SHAPE = new Shape();
  static MATRIX = new FlashMatrix();
  static COLOR_TRANSFORM = new ColorTransform();
  static GREYSCALE_FILTER = new FlashColorMatrixFilter();
  static ZERO_POINT = new FlashPoint();
  _tintedBitmap = null;
  _tintedSource = null;
  _tintedGreyscale = false;
  _preparedTint = false;
  _preparedColor = 0;
  _tileBitmap = null;
  _tileSource = null;
  _tileScaleX = 0;
  _tileScaleY = 0;
  _tileSpacing = 0;
  static scaleForMode(e, t, r, a, s) {
    if (t <= 0 || r <= 0 || a <= 0 || s <= 0) return 1;
    let o = a / t;
    let d = s / r;
    return BitmapFillController.normalizeFillMode(e) === BitmapFillController.FILL_MODE_CONTAIN
      ? Math.min(o, d)
      : Math.max(o, d);
  }
  static tileStep(e, t, r) {
    if (Number.isNaN(e) || e <= 0) {
      e = 1;
    }
    if (Number.isNaN(t) || t === 0) {
      t = 1;
    }
    return Math.max(1, e * Math.abs(t) + BitmapFillController.normalizeSpacing(r));
  }
  dispose() {
    this._tintedBitmap?.dispose();
    this._tintedBitmap = null;
    this.disposeTileBitmap();
    this._tintedSource = null;
    this._tileSource = null;
    super.dispose();
  }
  draw(e, t, r, a, s) {
    if (!(e instanceof BitmapFillController) || r.width <= 0 || r.height <= 0) return;
    t.fillRect(r, 0);
    let o = e.bitmapData;
    if (!(o == null || o.width <= 0 || o.height <= 0))
      switch (((o = this.prepareBitmapData(o, e)), e.fillMode)) {
        case BitmapFillController.FILL_MODE_TILE:
          this.drawTile(e, t, r, o);
          break;
        case BitmapFillController.FILL_MODE_CENTER:
          this.drawScaled(e, t, r, o, this.scaleXForController(e), this.scaleYForController(e));
          break;
        case BitmapFillController.FILL_MODE_COVER:
          this.drawFitted(e, t, r, o, BitmapFillController.FILL_MODE_COVER);
          break;
        case BitmapFillController.FILL_MODE_CONTAIN:
          this.drawFitted(e, t, r, o, BitmapFillController.FILL_MODE_CONTAIN);
          break;
        default:
          BitmapFillSkinRenderer.drawStretch(e, t, r, o);
          break;
      }
  }
  prepareBitmapData(e, t) {
    if (!t.greyscale && !t.tint) {
      this._tintedBitmap?.dispose();
      this._tintedBitmap = null;
      this._tintedSource = null;
      this.disposeTileBitmap();
      return e;
    }
    let r = t.tint ? t.color : 0;
    return this._tintedBitmap != null &&
      this._tintedSource === e &&
      this._tintedGreyscale === t.greyscale &&
      this._preparedTint === t.tint &&
      this._preparedColor === r
      ? this._tintedBitmap
      : (this._tintedBitmap == null || this._tintedBitmap.width !== e.width || this._tintedBitmap.height !== e.height
          ? (this._tintedBitmap?.dispose(), (this._tintedBitmap = new BitmapData(e.width, e.height, true, 0)))
          : this._tintedBitmap.fillRect(this._tintedBitmap.rect, 0),
        this._tintedBitmap.copyPixels(e, e.rect, BitmapFillSkinRenderer.ZERO_POINT, null, null, true),
        t.greyscale &&
          ((BitmapFillSkinRenderer.GREYSCALE_FILTER.matrix = [
            BitmapFillSkinRenderer.R,
            BitmapFillSkinRenderer.G,
            BitmapFillSkinRenderer.B,
            0,
            0,
            BitmapFillSkinRenderer.R,
            BitmapFillSkinRenderer.G,
            BitmapFillSkinRenderer.B,
            0,
            0,
            BitmapFillSkinRenderer.R,
            BitmapFillSkinRenderer.G,
            BitmapFillSkinRenderer.B,
            0,
            0,
            0,
            0,
            0,
            1,
            0,
          ]),
          this._tintedBitmap.applyFilter(
            this._tintedBitmap,
            this._tintedBitmap.rect,
            BitmapFillSkinRenderer.ZERO_POINT,
            BitmapFillSkinRenderer.GREYSCALE_FILTER,
          )),
        t.tint &&
          this._tintedBitmap.colorTransform(this._tintedBitmap.rect, BitmapFillSkinRenderer.colorTransformFor(t)),
        this.disposeTileBitmap(),
        (this._tintedSource = e),
        (this._tintedGreyscale = t.greyscale),
        (this._preparedTint = t.tint),
        (this._preparedColor = r),
        this._tintedBitmap);
  }
  disposeTileBitmap() {
    this._tileBitmap?.dispose();
    this._tileBitmap = null;
    this._tileSource = null;
  }
  static drawStretch(e, t, r, a) {
    let s = this.isFlippedX(e);
    let o = this.isFlippedY(e);
    this.MATRIX.identity();
    this.MATRIX.a = (r.width / a.width) * (s ? -1 : 1);
    this.MATRIX.d = (r.height / a.height) * (o ? -1 : 1);
    this.MATRIX.tx = s ? r.right : r.x;
    this.MATRIX.ty = o ? r.bottom : r.y;
    t.draw(a, this.MATRIX, null, null, r, false);
  }
  drawTile(e, t, r, a) {
    let s = this.scaleXForController(e);
    let o = this.scaleYForController(e);
    let d = BitmapFillController.normalizeSpacing(e.spacing);
    let c = BitmapFillSkinRenderer.tileStep(a.width, s, d);
    let f = BitmapFillSkinRenderer.tileStep(a.height, o, d);
    let l = BitmapFillSkinRenderer.xForPivot(r, c, e.pivotPoint);
    let b = BitmapFillSkinRenderer.yForPivot(r, f, e.pivotPoint);
    let _ = a;
    BitmapFillSkinRenderer.MATRIX.identity();
    if (d > 0) {
      _ = this.tileBitmapFor(a, s, o, d);
      BitmapFillSkinRenderer.MATRIX.identity();
      BitmapFillSkinRenderer.MATRIX.tx = l;
      BitmapFillSkinRenderer.MATRIX.ty = b;
    } else {
      BitmapFillSkinRenderer.MATRIX.a = s;
      BitmapFillSkinRenderer.MATRIX.d = o;
      BitmapFillSkinRenderer.MATRIX.tx = s < 0 ? l + c : l;
      BitmapFillSkinRenderer.MATRIX.ty = o < 0 ? b + f : b;
    }
    let u = BitmapFillSkinRenderer.SHAPE.graphics;
    u.clear();
    u.beginBitmapFill(_, BitmapFillSkinRenderer.MATRIX, true, false);
    u.drawRect(r.x, r.y, r.width, r.height);
    u.endFill();
    t.draw(BitmapFillSkinRenderer.SHAPE, void 0, null, null, r, false);
    u.clear();
  }
  tileBitmapFor(e, t, r, a) {
    let s = Math.ceil(BitmapFillSkinRenderer.tileStep(e.width, t, a));
    let o = Math.ceil(BitmapFillSkinRenderer.tileStep(e.height, r, a));
    return this._tileBitmap != null &&
      this._tileSource === e &&
      this._tileScaleX === t &&
      this._tileScaleY === r &&
      this._tileSpacing === a &&
      this._tileBitmap.width === s &&
      this._tileBitmap.height === o
      ? this._tileBitmap
      : (this._tileBitmap?.dispose(),
        (this._tileBitmap = new BitmapData(s, o, true, 0)),
        (this._tileSource = e),
        (this._tileScaleX = t),
        (this._tileScaleY = r),
        (this._tileSpacing = a),
        BitmapFillSkinRenderer.MATRIX.identity(),
        (BitmapFillSkinRenderer.MATRIX.a = t),
        (BitmapFillSkinRenderer.MATRIX.d = r),
        (BitmapFillSkinRenderer.MATRIX.tx = t < 0 ? e.width * Math.abs(t) : 0),
        (BitmapFillSkinRenderer.MATRIX.ty = r < 0 ? e.height * Math.abs(r) : 0),
        this._tileBitmap.draw(e, BitmapFillSkinRenderer.MATRIX, null, null, null, false),
        this._tileBitmap);
  }
  drawFitted(e, t, r, a, s) {
    let o = BitmapFillSkinRenderer.normalizeZoom(e.zoomX);
    let d = BitmapFillSkinRenderer.normalizeZoom(e.zoomY);
    let c = BitmapFillSkinRenderer.scaleForMode(s, a.width * o, a.height * d, r.width, r.height);
    this.drawScaled(e, t, r, a, this.scaleXForController(e) * c, this.scaleYForController(e) * c);
  }
  drawScaled(e, t, r, a, s, o) {
    let d = a.width * Math.abs(s);
    let c = a.height * Math.abs(o);
    let f = BitmapFillSkinRenderer.xForPivot(r, d, e.pivotPoint);
    let l = BitmapFillSkinRenderer.yForPivot(r, c, e.pivotPoint);
    BitmapFillSkinRenderer.MATRIX.identity();
    BitmapFillSkinRenderer.MATRIX.a = s;
    BitmapFillSkinRenderer.MATRIX.d = o;
    BitmapFillSkinRenderer.MATRIX.tx = s < 0 ? f + d : f;
    BitmapFillSkinRenderer.MATRIX.ty = o < 0 ? l + c : l;
    t.draw(a, BitmapFillSkinRenderer.MATRIX, null, null, r, false);
  }
  scaleXForController(e) {
    return BitmapFillSkinRenderer.normalizeZoom(e.zoomX) * (BitmapFillSkinRenderer.isFlippedX(e) ? -1 : 1);
  }
  scaleYForController(e) {
    return BitmapFillSkinRenderer.normalizeZoom(e.zoomY) * (BitmapFillSkinRenderer.isFlippedY(e) ? -1 : 1);
  }
  static normalizeZoom(e) {
    return Number.isNaN(e) || e === 0 ? 1 : Math.abs(e);
  }
  static isFlippedX(e) {
    return e.zoomX < 0 !== e.flipX;
  }
  static isFlippedY(e) {
    return e.zoomY < 0 !== e.flipY;
  }
  static xForPivot(e, t, r) {
    switch (r) {
      case PivotPoint.TOP_CENTER:
      case PivotPoint.CENTER:
      case PivotPoint.BOTTOM_CENTER:
        return e.x + (e.width - t) / 2;
      case PivotPoint.TOP_RIGHT:
      case PivotPoint.CENTER_RIGHT:
      case PivotPoint.BOTTOM_RIGHT:
        return e.right - t;
      default:
        return e.x;
    }
  }
  static yForPivot(e, t, r) {
    switch (r) {
      case PivotPoint.CENTER_LEFT:
      case PivotPoint.CENTER:
      case PivotPoint.CENTER_RIGHT:
        return e.y + (e.height - t) / 2;
      case PivotPoint.BOTTOM_LEFT:
      case PivotPoint.BOTTOM_CENTER:
      case PivotPoint.BOTTOM_RIGHT:
        return e.bottom - t;
      default:
        return e.y;
    }
  }
  static colorTransformFor(e) {
    let t = this.COLOR_TRANSFORM;
    t.redMultiplier = e.tint ? ((e.color & 16711680) >> 16) / 255 : 1;
    t.greenMultiplier = e.tint ? ((e.color & 65280) >> 8) / 255 : 1;
    t.blueMultiplier = e.tint ? (e.color & 255) / 255 : 1;
    t.alphaMultiplier = 1;
    t.redOffset = 0;
    t.greenOffset = 0;
    t.blueOffset = 0;
    t.alphaOffset = 0;
    return t;
  }
  isStateDrawable(e) {
    return true;
  }
};
