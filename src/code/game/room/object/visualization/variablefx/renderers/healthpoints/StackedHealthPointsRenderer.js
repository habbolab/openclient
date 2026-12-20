var StackedHealthPointsRenderer = class StackedHealthPointsRenderer {
  constructor(context) {
    this._context = context;
    this._prebake = VariableFxConfigRendererPrebake.getOrCreate(context.config, () => this.createPrebake(context));
    this._fillArgb = this.resolveFillArgb(context);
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
  updateData(context, t) {
    this._context = context;
    this._fillArgb = this.resolveFillArgb(context);
    this._targetHeartCount = this.resolveTargetHeartCount();
    if (!this._initialized || context.status.isInitialize) {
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
    let visibleHeartCount = this._heartCountAnimator.visibleHeartCount;
    return Math.ceil(visibleHeartCount / this.heartsPerRow) > 1
      ? this.heartsPerRow
      : Math.max(1, Math.min(this.heartsPerRow, visibleHeartCount));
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
    let bitmapData = new BitmapData(this.frameWidth, this.frameHeight, true, 0);
    this._frame.bitmapData = bitmapData;
    this._frame.nativeTexture = null;
    this._frame.width = bitmapData.width;
    this._frame.height = bitmapData.height;
    this._renderedSignature = "";
  }
  renderFrame() {
    let bitmapData = this._frame.bitmapData;
    if (bitmapData != null) {
      bitmapData.lock();
      try {
        let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
        variableFxBitmapComposer.clear(0);
        for (let i = 0; i < this.renderHeartCount; i++) {
          let a = this.resolveHeartOpacity(i);
          if (a > 0) {
            this.drawHeart(variableFxBitmapComposer, i, a);
          }
        }
      } finally {
        bitmapData.unlock();
      }
    }
  }
  drawHeart(variableFxBitmapComposer, t, r) {
    let a = (t / this.heartsPerRow) | 0;
    let s = t % this.heartsPerRow;
    variableFxBitmapComposer.drawLayer(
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
    for (let i = 0; i < this.renderHeartCount; i++) e.push(this.resolveHeartOpacity(i));
    return this.frameWidth + "x" + this.frameHeight + ":" + this._fillArgb + ":" + e.join(",");
  }
  resolveTargetHeartCount() {
    let e = this._context.status.value - this._context.effectiveMinValue;
    let t = this._context.effectiveMaxValue - this._context.effectiveMinValue;
    return !Number.isFinite(e) || !Number.isFinite(t)
      ? 0
      : Math.min(Math.max(0, e | 0), Math.max(0, t | 0), this.heartsPerRow * StackedHealthPointsRenderer.MAX_ROWS);
  }
  createPrebake(variableFxRendererContext) {
    return new StackedHealthPointsHeartPrebake(this.resolveAssets(variableFxRendererContext));
  }
  resolveAssets(variableFxRendererContext) {
    let isMetallic = VariableFxColorType.resolvePaintColor(
      variableFxRendererContext.config.color,
      variableFxRendererContext.config.extra,
    ).isMetallic;
    let STACKED_HEALTH_POINTS_ASSET_NAMES = StackedHealthPointsRenderer.STACKED_HEALTH_POINTS_ASSET_NAMES;
    let layer = this.getLayer(
      variableFxRendererContext,
      isMetallic ? STACKED_HEALTH_POINTS_ASSET_NAMES.darkeningMetallic : STACKED_HEALTH_POINTS_ASSET_NAMES.darkening,
    );
    let layer2 = this.getLayer(
      variableFxRendererContext,
      isMetallic ? STACKED_HEALTH_POINTS_ASSET_NAMES.lightingMetallic : STACKED_HEALTH_POINTS_ASSET_NAMES.lighting,
    );
    return {
      background: this.getLayer(variableFxRendererContext, STACKED_HEALTH_POINTS_ASSET_NAMES.background),
      metallic: isMetallic
        ? this.getLayer(variableFxRendererContext, STACKED_HEALTH_POINTS_ASSET_NAMES.metallic)
        : null,
      overlays: [
        { blendMode: BlendMode.MULTIPLY, layer },
        { blendMode: BlendMode.ADD, layer: layer2 },
      ],
    };
  }
  getLayer(variableFxRendererContext, t) {
    let bitmapData = variableFxRendererContext.assetProvider?.getBitmapData(t);
    if (bitmapData == null) throw new Error("Missing Variable FX stacked health points layer '" + t + "'.");
    return bitmapData;
  }
  resolveFillArgb(variableFxRendererContext) {
    return (
      4278190080 |
      VariableFxColorType.resolveTargetPaintColor(
        variableFxRendererContext.config.color,
        variableFxRendererContext.config.extra,
        variableFxRendererContext.progress,
        variableFxRendererContext.status.extra,
      ).rgb
    );
  }
};
