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
  constructor(e) {
    this._context = e;
    this._prebake = VariableFxConfigRendererPrebake.getOrCreate(e.config, () => this.createPrebake(e));
    this.initializeProgressRenderer(e);
  }
  get frame() {
    return this._frame;
  }
  get isContinuous() {
    return this._progressRenderer != null && this._progressRenderer.isContinuous;
  }
  updateData(e, t) {
    this._context = e;
    this.updateLevelProgressTarget(e, t);
    this.updateProgressRendererData(e, t);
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
  createPrebake(e) {
    let t = VariableFxColorType.resolvePaintColor(e.config.color, e.config.extra);
    let r = this.resolveAssets(e, !!t.isMetallic);
    return new LevelWithProgressConfigPrebake(
      new LevelBadgePainter(r, { height: LevelWithProgressRenderer.FRAME_HEIGHT, width: 21, x: 0, y: 0 }),
    );
  }
  resolveAssets(e, t) {
    let r = LevelWithProgressRenderer.LEVEL_WITH_PROGRESS_ASSET_NAMES;
    return {
      background: this.getLayer(e, r.background),
      darkening: this.getLayer(e, t ? r.darkeningMetallic : r.darkening),
      frame: this.getLayer(e, r.frame),
      lighting: this.getLayer(e, t ? r.lightingMetallic : r.lighting),
      numbers: this.getLayer(e, r.numbers),
    };
  }
  getLayer(e, t) {
    let r = e.assetProvider?.getBitmapData(t);
    if (r == null) throw new Error("Missing Variable FX level with progress layer '" + t + "'.");
    return r;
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
        let r = this._progressRenderer == null ? null : this._progressRenderer.frame.bitmapData;
        let a = this.getCurrentBadgeRender();
        t.clear(0);
        if (r != null) {
          t.drawLayer(r, this.progressX, this.progressY, BlendMode.NORMAL, 255);
        }
        this._prebake.badgePainter.drawBadge(t, a, this.levelText, 0, 0);
      } finally {
        e.unlock();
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
  initializeProgressRenderer(e) {
    let t = this.resolveSubRendererId(e);
    let r = t == null ? null : VariableFxRendererType.resolveById(t | 0);
    if (t == null || r == null || r === e.config.renderer) return;
    let a = this.resolveSubRendererFactory(e, t | 0, r);
    if (a != null) {
      this._progressRendererConfig = this._prebake.getOrCreateProgressRendererConfig(() =>
        this.createProgressRendererConfig(e, t | 0, r),
      );
      this._progressRenderer = a(this.createProgressRendererContext(e));
    }
  }
  updateProgressRendererData(e, t) {
    if (this._progressRenderer != null) {
      this._progressRenderer.updateData(this.createProgressRendererContext(e), t);
    }
  }
  resolveSubRendererId(e) {
    let t = VariableFxColorType.readExtra(e.config.extra, "sub_renderer");
    if (t == null || t.length === 0) return null;
    let r = Number(t);
    return Number.isFinite(r) ? r | 0 : null;
  }
  resolveSubRendererFactory(e, t, r) {
    return e.rendererRegistry == null
      ? null
      : e.rendererRegistry.resolveByServerRenderer(t) || e.rendererRegistry.resolve("progress_bar", r);
  }
  createProgressRendererConfig(e, t, r) {
    let a =
      e.config.color === VariableFxColorType.DYNAMIC_LEVELLING ? VariableFxColorType.DYNAMIC_DELEGATED : e.config.color;
    return new VariableFxConfigData(
      "progress_bar",
      r,
      r,
      e.config.width,
      a,
      0,
      1,
      e.config.extra,
      e.config.categoryId,
      e.config.variableFxStyleId,
      t,
    );
  }
  createProgressRendererContext(e) {
    let t = this._levelProgress.displayedProgress;
    return new VariableFxRendererContext(
      e.assetProvider,
      this._progressRendererConfig,
      new VariableFxStatusData(
        t,
        null,
        null,
        this.createProgressRendererStatusExtra(this._progressRendererConfig),
        true,
      ),
      0,
      1,
      t,
      e.rendererRegistry,
    );
  }
  disposeProgressRenderer() {
    if (this._progressRenderer != null) {
      this._progressRenderer.dispose();
      this._progressRenderer = null;
    }
    this._progressRendererConfig = null;
  }
  updateLevelProgressTarget(e, t) {
    let r = this.resolveLevelProgressSample(e);
    if (!this._levelProgressInitialized || e.status.isInitialize) {
      this._levelProgress.snapTo(r, t);
      this._levelProgressInitialized = true;
      return;
    }
    this._levelProgress.setTarget(r, t);
  }
  resolveLevelProgressSample(e) {
    let t = Number(VariableFxColorType.readExtra(e.status.extra, "current_level"));
    let r = Number(VariableFxColorType.readExtra(e.status.extra, "max_level"));
    let a = String(VariableFxColorType.readExtra(e.status.extra, "is_maxed")).toLowerCase() === "true";
    let s = LevelProgressPathAnimator.resolveLevelProgressSampleProgress(
      e.progress,
      e.status.value,
      e.effectiveMinValue,
      e.effectiveMaxValue,
      a,
    );
    return new LevelProgressPathSample(t, s, a, Number.isFinite(r) ? r : null);
  }
  createDisplayedLevelStatusExtra() {
    let e = new HabboMap();
    e.add("max_level", VariableFxColorType.readExtra(this._context.status.extra, "max_level"));
    e.add("is_maxed", VariableFxColorType.readExtra(this._context.status.extra, "is_maxed"));
    e.add("current_level", String(this._levelProgress.displayedLevel));
    let t = VariableFxColorType.readExtra(this._context.status.extra, "delegated_color");
    if (t != null) {
      e.add("delegated_color", t);
    }
    return e;
  }
  createProgressRendererStatusExtra(e) {
    let t = new HabboMap();
    if (e.color !== VariableFxColorType.DYNAMIC_DELEGATED) {
      let r =
        e.color === VariableFxColorType.DYNAMIC_TEAM_COLOR
          ? VariableFxColorType.readExtra(this._context.status.extra, "delegated_color")
          : null;
      if (r != null) {
        t.add("delegated_color", r);
      }
      return t;
    }
    t.add("delegated_color", this.formatRgbHex(this.displayedFrameArgb & 16777215));
    return t;
  }
  formatRgbHex(e) {
    let t = (e & 16777215).toString(16);
    for (; t.length < 6;) t = "0" + t;
    return "#" + t;
  }
};
