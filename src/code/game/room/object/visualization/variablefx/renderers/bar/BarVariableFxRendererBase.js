var BarVariableFxRendererBase = class BarVariableFxRendererBase {
  constructor(e) {
    this._context = e;
  }
  static {
    __name(this, "BarVariableFxRendererBase");
  }
  static FILL_COLOR_TRANSITION_MS = 300;
  _fillColor = new AnimatedPaintColor(BarVariableFxRendererBase.FILL_COLOR_TRANSITION_MS);
  _frame = new VariableFxFrame();
  _initialized = false;
  _lastRenderedFillColor = -1;
  _lastRenderedPixelWidth = -1;
  mProgress = new VariableFxAnimatedScalar(1e-5, 0.003, 1e-4, 8e-6);
  get frame() {
    return this._frame;
  }
  get isContinuous() {
    return false;
  }
  updateData(e, t) {
    this._context = e;
    if (!this._initialized || e.status.isInitialize) {
      this.mProgress.snapTo(e.progress, t);
      this._fillColor.snapTo(this.resolveFillColorSource(), t);
      this._initialized = true;
      return;
    }
    this.mProgress.setTarget(e.progress, t);
    this._fillColor.setTarget(this.resolveFillColorSource(), t);
  }
  needsUpdate(e) {
    return (
      this.hasRenderChange(e) ||
      this.mProgress.needsUpdate(e, this.progressPixelWidth) ||
      this._fillColor.needsUpdate(e)
    );
  }
  update(e) {
    this.advanceAnimation(e);
    return this.hasRenderChange(e)
      ? (this.ensureFrameBitmap(),
        this.renderFrame(e),
        (this._lastRenderedFillColor = this._fillColor.value),
        (this._lastRenderedPixelWidth = this.calculateFilledPixelWidth()),
        this.didRenderFrame(e),
        this._frame.updateId++,
        true)
      : false;
  }
  dispose() {
    this._frame.disposeBitmap();
  }
  get context() {
    return this._context;
  }
  get displayedFillArgb() {
    return this._fillColor.argb;
  }
  get displayedFillRgb() {
    return this._fillColor.value;
  }
  get displayedProgress() {
    return this.mProgress.value;
  }
  get mutableFrame() {
    return this._frame;
  }
  get frameWidth() {
    return 0;
  }
  get frameHeight() {
    return 0;
  }
  get progressPixelWidth() {
    return 0;
  }
  calculateFilledPixelWidth() {
    return Math.max(0, Math.min(this.progressPixelWidth, (this.displayedProgress * this.progressPixelWidth) | 0));
  }
  createFrameBitmap(e, t) {
    return new BitmapData(e, t, true, 0);
  }
  renderFrame(e) {}
  hasRendererSpecificRenderChange(e) {
    return false;
  }
  didRenderFrame(e) {}
  advanceAnimation(e) {
    this.mProgress.update(e);
    this._fillColor.update(this.resolveFillColorSource(), e);
  }
  hasRenderChange(e) {
    let t = this.calculateFilledPixelWidth();
    return this._frame.bitmapData == null ||
      this._frame.width !== this.frameWidth ||
      this._frame.height !== this.frameHeight ||
      t !== this._lastRenderedPixelWidth
      ? true
      : (this._fillColor.value !== this._lastRenderedFillColor && (t > 0 || this._lastRenderedPixelWidth > 0)) ||
          this.hasRendererSpecificRenderChange(e);
  }
  ensureFrameBitmap() {
    if (
      this._frame.bitmapData != null &&
      this._frame.width === this.frameWidth &&
      this._frame.height === this.frameHeight
    )
      return;
    this._frame.disposeBitmap();
    let e = this.createFrameBitmap(this.frameWidth, this.frameHeight);
    if (e == null) throw new Error("Variable FX bar renderer could not allocate a frame bitmap.");
    this._frame.bitmapData = e;
    this._frame.nativeTexture = null;
    this._frame.width = e.width;
    this._frame.height = e.height;
    this._lastRenderedFillColor = -1;
    this._lastRenderedPixelWidth = -1;
  }
  resolveFillColorSource() {
    return {
      color: this._context.config.color,
      extra: this._context.config.extra,
      progress: this.displayedProgress,
      statusExtra: this._context.status.extra,
    };
  }
};
