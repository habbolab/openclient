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
  static scaleForMode(fillMode, sourceWidth, sourceHeight, targetWidth, targetHeight) {
    if (sourceWidth <= 0 || sourceHeight <= 0 || targetWidth <= 0 || targetHeight <= 0) return 1;
    let ratioX = targetWidth / sourceWidth;
    let ratioY = targetHeight / sourceHeight;
    return BitmapFillController.normalizeFillMode(fillMode) === BitmapFillController.FILL_MODE_CONTAIN
      ? Math.min(ratioX, ratioY)
      : Math.max(ratioX, ratioY);
  }
  static tileStep(size, scale, spacing) {
    if (Number.isNaN(size) || size <= 0) {
      size = 1;
    }
    if (Number.isNaN(scale) || scale === 0) {
      scale = 1;
    }
    return Math.max(1, size * Math.abs(scale) + BitmapFillController.normalizeSpacing(spacing));
  }
  dispose() {
    this._tintedBitmap?.dispose();
    this._tintedBitmap = null;
    this.disposeTileBitmap();
    this._tintedSource = null;
    this._tileSource = null;
    super.dispose();
  }
  draw(windowModel, bitmapData, rectangle, state, unused) {
    if (!(windowModel instanceof BitmapFillController) || rectangle.width <= 0 || rectangle.height <= 0) return;
    bitmapData.fillRect(rectangle, 0);
    let sourceBitmap = windowModel.bitmapData;
    if (!(sourceBitmap == null || sourceBitmap.width <= 0 || sourceBitmap.height <= 0))
      switch (((sourceBitmap = this.prepareBitmapData(sourceBitmap, windowModel)), windowModel.fillMode)) {
        case BitmapFillController.FILL_MODE_TILE:
          this.drawTile(windowModel, bitmapData, rectangle, sourceBitmap);
          break;
        case BitmapFillController.FILL_MODE_CENTER:
          this.drawScaled(
            windowModel,
            bitmapData,
            rectangle,
            sourceBitmap,
            this.scaleXForController(windowModel),
            this.scaleYForController(windowModel),
          );
          break;
        case BitmapFillController.FILL_MODE_COVER:
          this.drawFitted(windowModel, bitmapData, rectangle, sourceBitmap, BitmapFillController.FILL_MODE_COVER);
          break;
        case BitmapFillController.FILL_MODE_CONTAIN:
          this.drawFitted(windowModel, bitmapData, rectangle, sourceBitmap, BitmapFillController.FILL_MODE_CONTAIN);
          break;
        default:
          BitmapFillSkinRenderer.drawStretch(windowModel, bitmapData, rectangle, sourceBitmap);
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
    let tintColor = bitmapFillController.tint ? bitmapFillController.color : 0;
    return this._tintedBitmap != null &&
      this._tintedSource === tintedSource &&
      this._tintedGreyscale === bitmapFillController.greyscale &&
      this._preparedTint === bitmapFillController.tint &&
      this._preparedColor === tintColor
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
        (this._preparedColor = tintColor),
        this._tintedBitmap);
  }
  disposeTileBitmap() {
    this._tileBitmap?.dispose();
    this._tileBitmap = null;
    this._tileSource = null;
  }
  static drawStretch(bitmapFillController, bitmapData, rectangle, sourceBitmap) {
    let flippedX = this.isFlippedX(bitmapFillController);
    let flippedY = this.isFlippedY(bitmapFillController);
    this.MATRIX.identity();
    this.MATRIX.a = (rectangle.width / sourceBitmap.width) * (flippedX ? -1 : 1);
    this.MATRIX.d = (rectangle.height / sourceBitmap.height) * (flippedY ? -1 : 1);
    this.MATRIX.tx = flippedX ? rectangle.right : rectangle.x;
    this.MATRIX.ty = flippedY ? rectangle.bottom : rectangle.y;
    bitmapData.draw(sourceBitmap, this.MATRIX, null, null, rectangle, false);
  }
  drawTile(bitmapFillController, bitmapData, rectangle, sourceBitmap) {
    let scaleX = this.scaleXForController(bitmapFillController);
    let scaleY = this.scaleYForController(bitmapFillController);
    let spacing = BitmapFillController.normalizeSpacing(bitmapFillController.spacing);
    let stepX = BitmapFillSkinRenderer.tileStep(sourceBitmap.width, scaleX, spacing);
    let stepY = BitmapFillSkinRenderer.tileStep(sourceBitmap.height, scaleY, spacing);
    let startX = BitmapFillSkinRenderer.xForPivot(rectangle, stepX, bitmapFillController.pivotPoint);
    let startY = BitmapFillSkinRenderer.yForPivot(rectangle, stepY, bitmapFillController.pivotPoint);
    let fillBitmap = sourceBitmap;
    BitmapFillSkinRenderer.MATRIX.identity();
    if (spacing > 0) {
      fillBitmap = this.tileBitmapFor(sourceBitmap, scaleX, scaleY, spacing);
      BitmapFillSkinRenderer.MATRIX.identity();
      BitmapFillSkinRenderer.MATRIX.tx = startX;
      BitmapFillSkinRenderer.MATRIX.ty = startY;
    } else {
      BitmapFillSkinRenderer.MATRIX.a = scaleX;
      BitmapFillSkinRenderer.MATRIX.d = scaleY;
      BitmapFillSkinRenderer.MATRIX.tx = scaleX < 0 ? startX + stepX : startX;
      BitmapFillSkinRenderer.MATRIX.ty = scaleY < 0 ? startY + stepY : startY;
    }
    let graphics = BitmapFillSkinRenderer.SHAPE.graphics;
    graphics.clear();
    graphics.beginBitmapFill(fillBitmap, BitmapFillSkinRenderer.MATRIX, true, false);
    graphics.drawRect(rectangle.x, rectangle.y, rectangle.width, rectangle.height);
    graphics.endFill();
    bitmapData.draw(BitmapFillSkinRenderer.SHAPE, void 0, null, null, rectangle, false);
    graphics.clear();
  }
  tileBitmapFor(tileSource, tileScaleX, tileScaleY, tileSpacing) {
    let tileWidth = Math.ceil(BitmapFillSkinRenderer.tileStep(tileSource.width, tileScaleX, tileSpacing));
    let tileHeight = Math.ceil(BitmapFillSkinRenderer.tileStep(tileSource.height, tileScaleY, tileSpacing));
    return this._tileBitmap != null &&
      this._tileSource === tileSource &&
      this._tileScaleX === tileScaleX &&
      this._tileScaleY === tileScaleY &&
      this._tileSpacing === tileSpacing &&
      this._tileBitmap.width === tileWidth &&
      this._tileBitmap.height === tileHeight
      ? this._tileBitmap
      : (this._tileBitmap?.dispose(),
        (this._tileBitmap = new BitmapData(tileWidth, tileHeight, true, 0)),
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
  drawFitted(bitmapFillController, bitmapData, rectangle, sourceBitmap, fillMode) {
    let zoomX = BitmapFillSkinRenderer.normalizeZoom(bitmapFillController.zoomX);
    let zoomY = BitmapFillSkinRenderer.normalizeZoom(bitmapFillController.zoomY);
    let fitScale = BitmapFillSkinRenderer.scaleForMode(
      fillMode,
      sourceBitmap.width * zoomX,
      sourceBitmap.height * zoomY,
      rectangle.width,
      rectangle.height,
    );
    this.drawScaled(
      bitmapFillController,
      bitmapData,
      rectangle,
      sourceBitmap,
      this.scaleXForController(bitmapFillController) * fitScale,
      this.scaleYForController(bitmapFillController) * fitScale,
    );
  }
  drawScaled(bitmapFillController, bitmapData, rectangle, sourceBitmap, scaleX, scaleY) {
    let scaledWidth = sourceBitmap.width * Math.abs(scaleX);
    let scaledHeight = sourceBitmap.height * Math.abs(scaleY);
    let offsetX = BitmapFillSkinRenderer.xForPivot(rectangle, scaledWidth, bitmapFillController.pivotPoint);
    let offsetY = BitmapFillSkinRenderer.yForPivot(rectangle, scaledHeight, bitmapFillController.pivotPoint);
    BitmapFillSkinRenderer.MATRIX.identity();
    BitmapFillSkinRenderer.MATRIX.a = scaleX;
    BitmapFillSkinRenderer.MATRIX.d = scaleY;
    BitmapFillSkinRenderer.MATRIX.tx = scaleX < 0 ? offsetX + scaledWidth : offsetX;
    BitmapFillSkinRenderer.MATRIX.ty = scaleY < 0 ? offsetY + scaledHeight : offsetY;
    bitmapData.draw(sourceBitmap, BitmapFillSkinRenderer.MATRIX, null, null, rectangle, false);
  }
  scaleXForController(bitmapFillController) {
    return (
      BitmapFillSkinRenderer.normalizeZoom(bitmapFillController.zoomX) *
      (BitmapFillSkinRenderer.isFlippedX(bitmapFillController) ? -1 : 1)
    );
  }
  scaleYForController(bitmapFillController) {
    return (
      BitmapFillSkinRenderer.normalizeZoom(bitmapFillController.zoomY) *
      (BitmapFillSkinRenderer.isFlippedY(bitmapFillController) ? -1 : 1)
    );
  }
  static normalizeZoom(zoom) {
    return Number.isNaN(zoom) || zoom === 0 ? 1 : Math.abs(zoom);
  }
  static isFlippedX(bitmapFillController) {
    return bitmapFillController.zoomX < 0 !== bitmapFillController.flipX;
  }
  static isFlippedY(bitmapFillController) {
    return bitmapFillController.zoomY < 0 !== bitmapFillController.flipY;
  }
  static xForPivot(rectangle, width, pivotPoint) {
    switch (pivotPoint) {
      case PivotPoint.TOP_CENTER:
      case PivotPoint.CENTER:
      case PivotPoint.BOTTOM_CENTER:
        return rectangle.x + (rectangle.width - width) / 2;
      case PivotPoint.TOP_RIGHT:
      case PivotPoint.CENTER_RIGHT:
      case PivotPoint.BOTTOM_RIGHT:
        return rectangle.right - width;
      default:
        return rectangle.x;
    }
  }
  static yForPivot(rectangle, height, pivotPoint) {
    switch (pivotPoint) {
      case PivotPoint.CENTER_LEFT:
      case PivotPoint.CENTER:
      case PivotPoint.CENTER_RIGHT:
        return rectangle.y + (rectangle.height - height) / 2;
      case PivotPoint.BOTTOM_LEFT:
      case PivotPoint.BOTTOM_CENTER:
      case PivotPoint.BOTTOM_RIGHT:
        return rectangle.bottom - height;
      default:
        return rectangle.y;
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
  isStateDrawable(state) {
    return true;
  }
};
