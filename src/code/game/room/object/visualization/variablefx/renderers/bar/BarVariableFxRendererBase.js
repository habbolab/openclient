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
  updateData(context, time) {
    this._context = context;
    if (!this._initialized || context.status.isInitialize) {
      this.mProgress.snapTo(context.progress, time);
      this._fillColor.snapTo(this.resolveFillColorSource(), time);
      this._initialized = true;
      return;
    }
    this.mProgress.setTarget(context.progress, time);
    this._fillColor.setTarget(this.resolveFillColorSource(), time);
  }
  needsUpdate(time) {
    return (
      this.hasRenderChange(time) ||
      this.mProgress.needsUpdate(time, this.progressPixelWidth) ||
      this._fillColor.needsUpdate(time)
    );
  }
  update(time) {
    this.advanceAnimation(time);
    return this.hasRenderChange(time)
      ? (this.ensureFrameBitmap(),
        this.renderFrame(time),
        (this._lastRenderedFillColor = this._fillColor.value),
        (this._lastRenderedPixelWidth = this.calculateFilledPixelWidth()),
        this.didRenderFrame(time),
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
  createFrameBitmap(width, height) {
    return new BitmapData(width, height, true, 0);
  }
  renderFrame(time) {}
  hasRendererSpecificRenderChange(time) {
    return false;
  }
  didRenderFrame(time) {}
  advanceAnimation(time) {
    this.mProgress.update(time);
    this._fillColor.update(this.resolveFillColorSource(), time);
  }
  hasRenderChange(time) {
    let filledPixelWidth = this.calculateFilledPixelWidth();
    return this._frame.bitmapData == null ||
      this._frame.width !== this.frameWidth ||
      this._frame.height !== this.frameHeight ||
      filledPixelWidth !== this._lastRenderedPixelWidth
      ? true
      : (this._fillColor.value !== this._lastRenderedFillColor &&
          (filledPixelWidth > 0 || this._lastRenderedPixelWidth > 0)) ||
          this.hasRendererSpecificRenderChange(time);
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
