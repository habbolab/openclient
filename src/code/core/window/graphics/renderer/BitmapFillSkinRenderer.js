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
  draw(windowModel, bitmapData, r, a, s) {
    if (!(windowModel instanceof BitmapFillController) || r.width <= 0 || r.height <= 0) return;
    bitmapData.fillRect(r, 0);
    let o = windowModel.bitmapData;
    if (!(o == null || o.width <= 0 || o.height <= 0))
      switch (((o = this.prepareBitmapData(o, windowModel)), windowModel.fillMode)) {
        case BitmapFillController.FILL_MODE_TILE:
          this.drawTile(windowModel, bitmapData, r, o);
          break;
        case BitmapFillController.FILL_MODE_CENTER:
          this.drawScaled(
            windowModel,
            bitmapData,
            r,
            o,
            this.scaleXForController(windowModel),
            this.scaleYForController(windowModel),
          );
          break;
        case BitmapFillController.FILL_MODE_COVER:
          this.drawFitted(windowModel, bitmapData, r, o, BitmapFillController.FILL_MODE_COVER);
          break;
        case BitmapFillController.FILL_MODE_CONTAIN:
          this.drawFitted(windowModel, bitmapData, r, o, BitmapFillController.FILL_MODE_CONTAIN);
          break;
        default:
          BitmapFillSkinRenderer.drawStretch(windowModel, bitmapData, r, o);
          break;
      }
  }
  prepareBitmapData(tintedSource, bitmapFillController) {
    if (!bitmapFillController.greyscale && !bitmapFillController.tint) {
      this._tintedBitmap?.dispose();
      this._tintedBitmap = null;
      this._tintedSource = null;
      this.disposeTileBitmap();
      return tintedSource;
    }
    let r = bitmapFillController.tint ? bitmapFillController.color : 0;
    return this._tintedBitmap != null &&
      this._tintedSource === tintedSource &&
      this._tintedGreyscale === bitmapFillController.greyscale &&
      this._preparedTint === bitmapFillController.tint &&
      this._preparedColor === r
      ? this._tintedBitmap
      : (this._tintedBitmap == null ||
        this._tintedBitmap.width !== tintedSource.width ||
        this._tintedBitmap.height !== tintedSource.height
          ? (this._tintedBitmap?.dispose(),
            (this._tintedBitmap = new BitmapData(tintedSource.width, tintedSource.height, true, 0)))
          : this._tintedBitmap.fillRect(this._tintedBitmap.rect, 0),
        this._tintedBitmap.copyPixels(
          tintedSource,
          tintedSource.rect,
          BitmapFillSkinRenderer.ZERO_POINT,
          null,
          null,
          true,
        ),
        bitmapFillController.greyscale &&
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
        bitmapFillController.tint &&
          this._tintedBitmap.colorTransform(
            this._tintedBitmap.rect,
            BitmapFillSkinRenderer.colorTransformFor(bitmapFillController),
          ),
        this.disposeTileBitmap(),
        (this._tintedSource = tintedSource),
        (this._tintedGreyscale = bitmapFillController.greyscale),
        (this._preparedTint = bitmapFillController.tint),
        (this._preparedColor = r),
        this._tintedBitmap);
  }
  disposeTileBitmap() {
    this._tileBitmap?.dispose();
    this._tileBitmap = null;
    this._tileSource = null;
  }
  static drawStretch(bitmapFillController, t, r, a) {
    let s = this.isFlippedX(bitmapFillController);
    let o = this.isFlippedY(bitmapFillController);
    this.MATRIX.identity();
    this.MATRIX.a = (r.width / a.width) * (s ? -1 : 1);
    this.MATRIX.d = (r.height / a.height) * (o ? -1 : 1);
    this.MATRIX.tx = s ? r.right : r.x;
    this.MATRIX.ty = o ? r.bottom : r.y;
    t.draw(a, this.MATRIX, null, null, r, false);
  }
  drawTile(bitmapFillController, t, r, a) {
    let s = this.scaleXForController(bitmapFillController);
    let o = this.scaleYForController(bitmapFillController);
    let d = BitmapFillController.normalizeSpacing(bitmapFillController.spacing);
    let c = BitmapFillSkinRenderer.tileStep(a.width, s, d);
    let f = BitmapFillSkinRenderer.tileStep(a.height, o, d);
    let l = BitmapFillSkinRenderer.xForPivot(r, c, bitmapFillController.pivotPoint);
    let b = BitmapFillSkinRenderer.yForPivot(r, f, bitmapFillController.pivotPoint);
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
    let graphics = BitmapFillSkinRenderer.SHAPE.graphics;
    graphics.clear();
    graphics.beginBitmapFill(_, BitmapFillSkinRenderer.MATRIX, true, false);
    graphics.drawRect(r.x, r.y, r.width, r.height);
    graphics.endFill();
    t.draw(BitmapFillSkinRenderer.SHAPE, void 0, null, null, r, false);
    graphics.clear();
  }
  tileBitmapFor(tileSource, tileScaleX, tileScaleY, tileSpacing) {
    let s = Math.ceil(BitmapFillSkinRenderer.tileStep(tileSource.width, tileScaleX, tileSpacing));
    let o = Math.ceil(BitmapFillSkinRenderer.tileStep(tileSource.height, tileScaleY, tileSpacing));
    return this._tileBitmap != null &&
      this._tileSource === tileSource &&
      this._tileScaleX === tileScaleX &&
      this._tileScaleY === tileScaleY &&
      this._tileSpacing === tileSpacing &&
      this._tileBitmap.width === s &&
      this._tileBitmap.height === o
      ? this._tileBitmap
      : (this._tileBitmap?.dispose(),
        (this._tileBitmap = new BitmapData(s, o, true, 0)),
        (this._tileSource = tileSource),
        (this._tileScaleX = tileScaleX),
        (this._tileScaleY = tileScaleY),
        (this._tileSpacing = tileSpacing),
        BitmapFillSkinRenderer.MATRIX.identity(),
        (BitmapFillSkinRenderer.MATRIX.a = tileScaleX),
        (BitmapFillSkinRenderer.MATRIX.d = tileScaleY),
        (BitmapFillSkinRenderer.MATRIX.tx = tileScaleX < 0 ? tileSource.width * Math.abs(tileScaleX) : 0),
        (BitmapFillSkinRenderer.MATRIX.ty = tileScaleY < 0 ? tileSource.height * Math.abs(tileScaleY) : 0),
        this._tileBitmap.draw(tileSource, BitmapFillSkinRenderer.MATRIX, null, null, null, false),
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
  static isFlippedX(bitmapFillController) {
    return bitmapFillController.zoomX < 0 !== bitmapFillController.flipX;
  }
  static isFlippedY(bitmapFillController) {
    return bitmapFillController.zoomY < 0 !== bitmapFillController.flipY;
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
  static colorTransformFor(bitmapFillController) {
    let COLOR_TRANSFORM = this.COLOR_TRANSFORM;
    COLOR_TRANSFORM.redMultiplier = bitmapFillController.tint
      ? ((bitmapFillController.color & 16711680) >> 16) / 255
      : 1;
    COLOR_TRANSFORM.greenMultiplier = bitmapFillController.tint ? ((bitmapFillController.color & 65280) >> 8) / 255 : 1;
    COLOR_TRANSFORM.blueMultiplier = bitmapFillController.tint ? (bitmapFillController.color & 255) / 255 : 1;
    COLOR_TRANSFORM.alphaMultiplier = 1;
    COLOR_TRANSFORM.redOffset = 0;
    COLOR_TRANSFORM.greenOffset = 0;
    COLOR_TRANSFORM.blueOffset = 0;
    COLOR_TRANSFORM.alphaOffset = 0;
    return COLOR_TRANSFORM;
  }
  isStateDrawable(e) {
    return true;
  }
};
