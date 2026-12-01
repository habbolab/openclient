var StackedHealthPointsRenderer = class StackedHealthPointsRenderer {
  constructor(e) {
    this._context = e;
    this._prebake = VariableFxConfigRendererPrebake.getOrCreate(e.config, () => this.createPrebake(e));
    this._fillArgb = this.resolveFillArgb(e);
  }
  static {
    __name(this, "StackedHealthPointsRenderer");
  }
  static STACKED_HEALTH_POINTS_ASSET_NAMES = {
    background: "variablefx_stacked_health_points_background",
    darkening: "variablefx_stacked_health_points_darkening",
    darkeningMetallic: "variablefx_stacked_health_points_darkening_metallic",
    lighting: "variablefx_stacked_health_points_lighting",
    lightingMetallic: "variablefx_stacked_health_points_lighting_metallic",
    metallic: "variablefx_stacked_health_points_metallic",
  };
  static HORIZONTAL_SPACING = 1;
  static VERTICAL_SPACING = 3;
  static MAX_ROWS = 20;
  _fillArgb = -1;
  _frame = new VariableFxFrame();
  _heartCountAnimator = new StackedHeartCountAnimator();
  _initialized = false;
  _renderedSignature = "";
  _prebake;
  _targetHeartCount = 0;
  get frame() {
    return this._frame;
  }
  get isContinuous() {
    return false;
  }
  updateData(e, t) {
    this._context = e;
    this._fillArgb = this.resolveFillArgb(e);
    this._targetHeartCount = this.resolveTargetHeartCount();
    if (!this._initialized || e.status.isInitialize) {
      this._heartCountAnimator.snapTo(this._targetHeartCount, t);
      this._initialized = true;
      return;
    }
    this._heartCountAnimator.setTarget(this._targetHeartCount, t);
  }
  needsUpdate(e) {
    return (
      this._frame.bitmapData == null ||
      this._frame.width !== this.frameWidth ||
      this._frame.height !== this.frameHeight ||
      this.createRenderedSignature() !== this._renderedSignature ||
      this._heartCountAnimator.needsUpdate(e, 1)
    );
  }
  update(e) {
    return !this._heartCountAnimator.update(e) && !this.needsUpdate(e)
      ? false
      : (this.ensureFrameBitmap(),
        this.renderFrame(),
        (this._renderedSignature = this.createRenderedSignature()),
        this._frame.updateId++,
        true);
  }
  dispose() {
    this._frame.disposeBitmap();
  }
  get heartWidth() {
    return this._prebake.heartWidth;
  }
  get heartHeight() {
    return this._prebake.heartHeight;
  }
  get heartsPerRow() {
    return StackedHealthPointsRenderer.resolveStackedHealthPointsPerRow(this._context.config.width);
  }
  get renderHeartCount() {
    return this._heartCountAnimator.visibleHeartCount;
  }
  get heightHeartCount() {
    return Math.max(this._targetHeartCount, this._heartCountAnimator.visibleHeartCount);
  }
  get rowCount() {
    return Math.max(1, Math.ceil(this.heightHeartCount / this.heartsPerRow));
  }
  get columnCount() {
    let e = this._heartCountAnimator.visibleHeartCount;
    return Math.ceil(e / this.heartsPerRow) > 1 ? this.heartsPerRow : Math.max(1, Math.min(this.heartsPerRow, e));
  }
  get frameWidth() {
    return this.columnCount * this.heartWidth + (this.columnCount - 1) * StackedHealthPointsRenderer.HORIZONTAL_SPACING;
  }
  get frameHeight() {
    return this.rowCount * this.heartHeight + (this.rowCount - 1) * StackedHealthPointsRenderer.VERTICAL_SPACING;
  }
  static resolveStackedHealthPointsPerRow(e) {
    return e === VariableFxWidth.LARGE ? 5 : 3;
  }
  ensureFrameBitmap() {
    if (
      this._frame.bitmapData != null &&
      this._frame.width === this.frameWidth &&
      this._frame.height === this.frameHeight
    )
      return;
    this._frame.disposeBitmap();
    let e = new BitmapData(this.frameWidth, this.frameHeight, true, 0);
    this._frame.bitmapData = e;
    this._frame.nativeTexture = null;
    this._frame.width = e.width;
    this._frame.height = e.height;
    this._renderedSignature = "";
  }
  renderFrame() {
    let e = this._frame.bitmapData;
    if (e != null) {
      e.lock();
      try {
        let t = new VariableFxBitmapComposer(e);
        t.clear(0);
        for (let r = 0; r < this.renderHeartCount; r++) {
          let a = this.resolveHeartOpacity(r);
          if (a > 0) {
            this.drawHeart(t, r, a);
          }
        }
      } finally {
        e.unlock();
      }
    }
  }
  drawHeart(e, t, r) {
    let a = (t / this.heartsPerRow) | 0;
    let s = t % this.heartsPerRow;
    e.drawLayer(
      this._prebake.getOrCreateHeartPrebake(this._fillArgb >>> 0),
      s * (this.heartWidth + StackedHealthPointsRenderer.HORIZONTAL_SPACING),
      (this.rowCount - a - 1) * (this.heartHeight + StackedHealthPointsRenderer.VERTICAL_SPACING),
      BlendMode.NORMAL,
      r,
    );
  }
  resolveHeartOpacity(e) {
    return Math.max(0, Math.min(255, Math.round((this._heartCountAnimator.getOpacity(e) + 1e-9) * 255)));
  }
  createRenderedSignature() {
    let e = [];
    for (let t = 0; t < this.renderHeartCount; t++) e.push(this.resolveHeartOpacity(t));
    return this.frameWidth + "x" + this.frameHeight + ":" + this._fillArgb + ":" + e.join(",");
  }
  resolveTargetHeartCount() {
    let e = this._context.status.value - this._context.effectiveMinValue;
    let t = this._context.effectiveMaxValue - this._context.effectiveMinValue;
    return !Number.isFinite(e) || !Number.isFinite(t)
      ? 0
      : Math.min(Math.max(0, e | 0), Math.max(0, t | 0), this.heartsPerRow * StackedHealthPointsRenderer.MAX_ROWS);
  }
  createPrebake(e) {
    return new StackedHealthPointsHeartPrebake(this.resolveAssets(e));
  }
  resolveAssets(e) {
    let t = VariableFxColorType.resolvePaintColor(e.config.color, e.config.extra).isMetallic;
    let r = StackedHealthPointsRenderer.STACKED_HEALTH_POINTS_ASSET_NAMES;
    let a = this.getLayer(e, t ? r.darkeningMetallic : r.darkening);
    let s = this.getLayer(e, t ? r.lightingMetallic : r.lighting);
    return {
      background: this.getLayer(e, r.background),
      metallic: t ? this.getLayer(e, r.metallic) : null,
      overlays: [
        { blendMode: BlendMode.MULTIPLY, layer: a },
        { blendMode: BlendMode.ADD, layer: s },
      ],
    };
  }
  getLayer(e, t) {
    let r = e.assetProvider?.getBitmapData(t);
    if (r == null) throw new Error("Missing Variable FX stacked health points layer '" + t + "'.");
    return r;
  }
  resolveFillArgb(e) {
    return (
      4278190080 |
      VariableFxColorType.resolveTargetPaintColor(e.config.color, e.config.extra, e.progress, e.status.extra).rgb
    );
  }
};
