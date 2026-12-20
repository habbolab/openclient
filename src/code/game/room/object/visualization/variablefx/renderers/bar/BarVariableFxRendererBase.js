var BarVariableFxRendererBase = class BarVariableFxRendererBase {
  constructor(context) {
    this._context = context;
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
  updateData(context, t) {
    this._context = context;
    if (!this._initialized || context.status.isInitialize) {
      this.mProgress.snapTo(context.progress, t);
      this._fillColor.snapTo(this.resolveFillColorSource(), t);
      this._initialized = true;
      return;
    }
    this.mProgress.setTarget(context.progress, t);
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
    let frameBitmap = this.createFrameBitmap(this.frameWidth, this.frameHeight);
    if (frameBitmap == null) throw new Error("Variable FX bar renderer could not allocate a frame bitmap.");
    this._frame.bitmapData = frameBitmap;
    this._frame.nativeTexture = null;
    this._frame.width = frameBitmap.width;
    this._frame.height = frameBitmap.height;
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
