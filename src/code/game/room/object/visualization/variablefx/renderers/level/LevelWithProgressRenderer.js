var LevelWithProgressRenderer = class LevelWithProgressRenderer {
  static {
    __name(this, "LevelWithProgressRenderer");
  }
  static LEVEL_WITH_PROGRESS_ASSET_NAMES = {
    background: "variablefx_level_with_progress_background",
    darkening: "variablefx_level_with_progress_darkening",
    darkeningMetallic: "variablefx_level_with_progress_darkening_metallic",
    frame: "variablefx_level_with_progress_frame",
    lighting: "variablefx_level_with_progress_lighting",
    lightingMetallic: "variablefx_level_with_progress_lighting_metallic",
    numbers: "variablefx_numbers_large",
  };
  static FRAME_HEIGHT = 21;
  static PROGRESS_BAR_OVERLAP_WIDTH = 3;
  _badgeRender = null;
  _badgeRenderKey = "";
  _context;
  _frame = new VariableFxFrame();
  _renderedSignature = "";
  _levelProgress = new LevelProgressPathAnimator();
  _levelProgressInitialized = false;
  _prebake;
  _progressRenderer = null;
  _progressRendererConfig = null;
  constructor(context) {
    this._context = context;
    this._prebake = VariableFxConfigRendererPrebake.getOrCreate(context.config, () => this.createPrebake(context));
    this.initializeProgressRenderer(context);
  }
  get frame() {
    return this._frame;
  }
  get isContinuous() {
    return this._progressRenderer != null && this._progressRenderer.isContinuous;
  }
  updateData(context, t) {
    this._context = context;
    this.updateLevelProgressTarget(context, t);
    this.updateProgressRendererData(context, t);
  }
  needsUpdate(e) {
    return this.isConfigPrebakeDisposed()
      ? false
      : this._levelProgress.needsUpdate(e, this.levelProgressPathPixelScale) ||
          (this._progressRenderer != null && this._progressRenderer.needsUpdate(e)) ||
          this.hasRenderChange();
  }
  update(e) {
    return this.isConfigPrebakeDisposed() ||
      (this._levelProgress.update(e) && this.updateProgressRendererData(this._context, e),
      !(this._progressRenderer != null && this._progressRenderer.update(e)) && !this.hasRenderChange())
      ? false
      : (this.ensureFrameBitmap(),
        this.renderFrame(),
        (this._renderedSignature = this.createRenderedSignature()),
        this._frame.updateId++,
        true);
  }
  dispose() {
    this.disposeCurrentBadgeRender();
    this.disposeProgressRenderer();
    this._frame.disposeBitmap();
  }
  get levelText() {
    return String(this._levelProgress.displayedLevel);
  }
  get digitCount() {
    return Math.max(1, this.levelText.length);
  }
  get badgeWidth() {
    return this._prebake.badgePainter.resolveFrameWidth(this.digitCount);
  }
  get frameWidth() {
    let e = this._progressRenderer == null ? 0 : this._progressRenderer.frame.width;
    return e <= 0 ? this.badgeWidth : this.progressX + e;
  }
  get frameHeight() {
    return Math.max(
      LevelWithProgressRenderer.FRAME_HEIGHT,
      this._progressRenderer == null ? 0 : this._progressRenderer.frame.height,
    );
  }
  get progressX() {
    return Math.max(0, this.badgeWidth - LevelWithProgressRenderer.PROGRESS_BAR_OVERLAP_WIDTH);
  }
  get progressY() {
    let e = this._progressRenderer == null ? 0 : this._progressRenderer.frame.height;
    return e <= 0 ? 0 : Math.max(0, ((this.frameHeight - e) / 2) | 0);
  }
  get levelProgressPathPixelScale() {
    return Math.max(1, this._progressRenderer == null ? this.badgeWidth : this._progressRenderer.frame.width);
  }
  get displayedFrameArgb() {
    return (
      (4278190080 |
        VariableFxColorType.resolveTargetPaintColor(
          this._context.config.color,
          this._context.config.extra,
          this._levelProgress.displayedProgress,
          this.createDisplayedLevelStatusExtra(),
        ).rgb) >>>
      0
    );
  }
  createPrebake(variableFxRendererContext) {
    let t = VariableFxColorType.resolvePaintColor(
      variableFxRendererContext.config.color,
      variableFxRendererContext.config.extra,
    );
    let r = this.resolveAssets(variableFxRendererContext, !!t.isMetallic);
    return new LevelWithProgressConfigPrebake(
      new LevelBadgePainter(r, { height: LevelWithProgressRenderer.FRAME_HEIGHT, width: 21, x: 0, y: 0 }),
    );
  }
  resolveAssets(variableFxRendererContext, t) {
    let LEVEL_WITH_PROGRESS_ASSET_NAMES = LevelWithProgressRenderer.LEVEL_WITH_PROGRESS_ASSET_NAMES;
    return {
      background: this.getLayer(variableFxRendererContext, LEVEL_WITH_PROGRESS_ASSET_NAMES.background),
      darkening: this.getLayer(
        variableFxRendererContext,
        t ? LEVEL_WITH_PROGRESS_ASSET_NAMES.darkeningMetallic : LEVEL_WITH_PROGRESS_ASSET_NAMES.darkening,
      ),
      frame: this.getLayer(variableFxRendererContext, LEVEL_WITH_PROGRESS_ASSET_NAMES.frame),
      lighting: this.getLayer(
        variableFxRendererContext,
        t ? LEVEL_WITH_PROGRESS_ASSET_NAMES.lightingMetallic : LEVEL_WITH_PROGRESS_ASSET_NAMES.lighting,
      ),
      numbers: this.getLayer(variableFxRendererContext, LEVEL_WITH_PROGRESS_ASSET_NAMES.numbers),
    };
  }
  getLayer(variableFxRendererContext, t) {
    let bitmapData = variableFxRendererContext.assetProvider?.getBitmapData(t);
    if (bitmapData == null) throw new Error("Missing Variable FX level with progress layer '" + t + "'.");
    return bitmapData;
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
        let r = this._progressRenderer == null ? null : this._progressRenderer.frame.bitmapData;
        let currentBadgeRender = this.getCurrentBadgeRender();
        variableFxBitmapComposer.clear(0);
        if (r != null) {
          variableFxBitmapComposer.drawLayer(r, this.progressX, this.progressY, BlendMode.NORMAL, 255);
        }
        this._prebake.badgePainter.drawBadge(variableFxBitmapComposer, currentBadgeRender, this.levelText, 0, 0);
      } finally {
        bitmapData.unlock();
      }
    }
  }
  getCurrentBadgeRender() {
    let e = this.digitCount + ":" + String(this.displayedFrameArgb);
    return this._badgeRender != null && this._badgeRenderKey === e
      ? this._badgeRender
      : (this.disposeCurrentBadgeRender(),
        (this._badgeRender = this._prebake.badgePainter.createBadgeRender(this.digitCount, this.displayedFrameArgb)),
        (this._badgeRenderKey = e),
        this._badgeRender);
  }
  disposeCurrentBadgeRender() {
    this._prebake?.badgePainter?.disposeBadgeRender(this._badgeRender);
    this._badgeRender = null;
    this._badgeRenderKey = "";
  }
  createRenderedSignature() {
    return (
      this.frameWidth +
      "x" +
      this.frameHeight +
      ":" +
      this._levelProgress.displayedLevel +
      ":" +
      this.displayedFrameArgb
    );
  }
  hasRenderChange() {
    return (
      this._frame.bitmapData == null ||
      this._frame.width !== this.frameWidth ||
      this._frame.height !== this.frameHeight ||
      this.createRenderedSignature() !== this._renderedSignature
    );
  }
  isConfigPrebakeDisposed() {
    return this._prebake == null || this._prebake.disposed;
  }
  initializeProgressRenderer(variableFxRendererContext) {
    let t = this.resolveSubRendererId(variableFxRendererContext);
    let r = t == null ? null : VariableFxRendererType.resolveById(t | 0);
    if (t == null || r == null || r === variableFxRendererContext.config.renderer) return;
    let a = this.resolveSubRendererFactory(variableFxRendererContext, t | 0, r);
    if (a != null) {
      this._progressRendererConfig = this._prebake.getOrCreateProgressRendererConfig(() =>
        this.createProgressRendererConfig(variableFxRendererContext, t | 0, r),
      );
      this._progressRenderer = a(this.createProgressRendererContext(variableFxRendererContext));
    }
  }
  updateProgressRendererData(variableFxRendererContext, t) {
    if (this._progressRenderer != null) {
      this._progressRenderer.updateData(this.createProgressRendererContext(variableFxRendererContext), t);
    }
  }
  resolveSubRendererId(variableFxRendererContext) {
    let t = VariableFxColorType.readExtra(variableFxRendererContext.config.extra, "sub_renderer");
    if (t == null || t.length === 0) return null;
    let r = Number(t);
    return Number.isFinite(r) ? r | 0 : null;
  }
  resolveSubRendererFactory(variableFxRendererContext, t, r) {
    return variableFxRendererContext.rendererRegistry == null
      ? null
      : variableFxRendererContext.rendererRegistry.resolveByServerRenderer(t) ||
          variableFxRendererContext.rendererRegistry.resolve("progress_bar", r);
  }
  createProgressRendererConfig(variableFxRendererContext, t, r) {
    let a =
      variableFxRendererContext.config.color === VariableFxColorType.DYNAMIC_LEVELLING
        ? VariableFxColorType.DYNAMIC_DELEGATED
        : variableFxRendererContext.config.color;
    return new VariableFxConfigData(
      "progress_bar",
      r,
      r,
      variableFxRendererContext.config.width,
      a,
      0,
      1,
      variableFxRendererContext.config.extra,
      variableFxRendererContext.config.categoryId,
      variableFxRendererContext.config.variableFxStyleId,
      t,
    );
  }
  createProgressRendererContext(variableFxRendererContext) {
    let displayedProgress = this._levelProgress.displayedProgress;
    return new VariableFxRendererContext(
      variableFxRendererContext.assetProvider,
      this._progressRendererConfig,
      new VariableFxStatusData(
        displayedProgress,
        null,
        null,
        this.createProgressRendererStatusExtra(this._progressRendererConfig),
        true,
      ),
      0,
      1,
      displayedProgress,
      variableFxRendererContext.rendererRegistry,
    );
  }
  disposeProgressRenderer() {
    if (this._progressRenderer != null) {
      this._progressRenderer.dispose();
      this._progressRenderer = null;
    }
    this._progressRendererConfig = null;
  }
  updateLevelProgressTarget(variableFxRendererContext, t) {
    let r = this.resolveLevelProgressSample(variableFxRendererContext);
    if (!this._levelProgressInitialized || variableFxRendererContext.status.isInitialize) {
      this._levelProgress.snapTo(r, t);
      this._levelProgressInitialized = true;
      return;
    }
    this._levelProgress.setTarget(r, t);
  }
  resolveLevelProgressSample(variableFxRendererContext) {
    let t = Number(VariableFxColorType.readExtra(variableFxRendererContext.status.extra, "current_level"));
    let r = Number(VariableFxColorType.readExtra(variableFxRendererContext.status.extra, "max_level"));
    let a =
      String(VariableFxColorType.readExtra(variableFxRendererContext.status.extra, "is_maxed")).toLowerCase() ===
      "true";
    let s = LevelProgressPathAnimator.resolveLevelProgressSampleProgress(
      variableFxRendererContext.progress,
      variableFxRendererContext.status.value,
      variableFxRendererContext.effectiveMinValue,
      variableFxRendererContext.effectiveMaxValue,
      a,
    );
    return new LevelProgressPathSample(t, s, a, Number.isFinite(r) ? r : null);
  }
  createDisplayedLevelStatusExtra() {
    let habboMap = new HabboMap();
    habboMap.add("max_level", VariableFxColorType.readExtra(this._context.status.extra, "max_level"));
    habboMap.add("is_maxed", VariableFxColorType.readExtra(this._context.status.extra, "is_maxed"));
    habboMap.add("current_level", String(this._levelProgress.displayedLevel));
    let t = VariableFxColorType.readExtra(this._context.status.extra, "delegated_color");
    if (t != null) {
      habboMap.add("delegated_color", t);
    }
    return habboMap;
  }
  createProgressRendererStatusExtra(variableFxConfigData) {
    let habboMap = new HabboMap();
    if (variableFxConfigData.color !== VariableFxColorType.DYNAMIC_DELEGATED) {
      let r =
        variableFxConfigData.color === VariableFxColorType.DYNAMIC_TEAM_COLOR
          ? VariableFxColorType.readExtra(this._context.status.extra, "delegated_color")
          : null;
      if (r != null) {
        habboMap.add("delegated_color", r);
      }
      return habboMap;
    }
    habboMap.add("delegated_color", this.formatRgbHex(this.displayedFrameArgb & 16777215));
    return habboMap;
  }
  formatRgbHex(e) {
    let t = (e & 16777215).toString(16);
    for (; t.length < 6;) t = "0" + t;
    return "#" + t;
  }
};
