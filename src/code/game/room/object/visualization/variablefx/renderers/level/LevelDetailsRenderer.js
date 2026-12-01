var LevelDetailsRenderer = class LevelDetailsRenderer {
  static {
    __name(this, "LevelDetailsRenderer");
  }
  static BADGE_X = 5;
  static BADGE_Y = 4;
  static BADGE_WIDTH = 21;
  static BADGE_HEIGHT = 21;
  static BAR_SPACING_X = 3;
  static BAR_Y = 19;
  static NUMBER_Y = 7;
  static FRAME_RIGHT_PADDING = 6;
  static FRAME_HEIGHT = 29;
  static BACKGROUND_SLICE_LEFT_WIDTH =
    LevelDetailsRenderer.BADGE_X + LevelDetailsRenderer.BADGE_WIDTH + LevelDetailsRenderer.BAR_SPACING_X;
  static BACKGROUND_SLICE_RIGHT_WIDTH = LevelDetailsRenderer.FRAME_RIGHT_PADDING;
  static LEVEL_DETAILS_ASSET_NAMES = {
    background: "variablefx_level_details_background",
    darkening: "variablefx_level_details_darkening",
    darkeningMetallic: "variablefx_level_details_darkening_metallic",
    frame: "variablefx_level_details_frame",
    lighting: "variablefx_level_details_lighting",
    lightingMetallic: "variablefx_level_details_lighting_metallic",
    numbers: "variablefx_numbers_large",
    numbersSmall: "variablefx_numbers_small",
  };
  _badgeRender = null;
  _badgeRenderKey = "";
  _context;
  _frame = new VariableFxFrame();
  _lastRenderedDigitCount = 0;
  _lastRenderedNumberKey = "";
  _renderedSignature = "";
  _levelProgress = new LevelProgressPathAnimator();
  _levelProgressInitialized = false;
  _numberProgress = new LevelDetailsNumberProgress();
  _prebake;
  _progressRenderer;
  _progressRendererConfig;
  constructor(e) {
    this._context = e;
    this._prebake = VariableFxConfigRendererPrebake.getOrCreate(e.config, () => this.createPrebake(e));
    this._progressRendererConfig = this._prebake.getOrCreateProgressRendererConfig(() =>
      this.createProgressRendererConfig(e),
    );
    this._progressRenderer = new ClassicMiniProgressBarRenderer(this.createProgressRendererContext(e));
  }
  get frame() {
    return this._frame;
  }
  get isContinuous() {
    return this._progressRenderer.isContinuous;
  }
  updateData(e, t) {
    this._context = e;
    let r = this.resolveLevelProgressSample(e);
    this.updateLevelProgressTarget(e, r, t);
    this.updateNumberProgressTarget(e, r);
    this.updateProgressRendererData(e, t);
  }
  needsUpdate(e) {
    return this.isConfigPrebakeDisposed()
      ? false
      : this._levelProgress.needsUpdate(e, this.levelProgressPathPixelScale) ||
          this._progressRenderer.needsUpdate(e) ||
          this.hasRenderChange() ||
          this.hasFinalNumberRenderChange();
  }
  update(e) {
    return this.isConfigPrebakeDisposed() ||
      (this._levelProgress.update(e) && this.updateProgressRendererData(this._context, e),
      !this._progressRenderer.update(e) && !this.hasRenderChange() && !this.hasFinalNumberRenderChange())
      ? false
      : (this.ensureFrameBitmap(),
        this.renderFrame(),
        (this._renderedSignature = this.createRenderedSignature()),
        this._frame.updateId++,
        true);
  }
  dispose() {
    this.disposeCurrentBadgeRender();
    this._progressRenderer.dispose();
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
  get progressX() {
    return LevelDetailsRenderer.BADGE_X + this.badgeWidth + LevelDetailsRenderer.BAR_SPACING_X;
  }
  get progressFrameWidth() {
    return this._progressRenderer.frame.width > 0
      ? this._progressRenderer.frame.width
      : this.resolveClassicProgressBarFrameWidth(this._context.config.width);
  }
  get frameWidth() {
    return this.progressX + this.progressFrameWidth + LevelDetailsRenderer.FRAME_RIGHT_PADDING;
  }
  get frameHeight() {
    return LevelDetailsRenderer.FRAME_HEIGHT;
  }
  get levelProgressPathPixelScale() {
    return Math.max(1, this.progressFrameWidth);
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
    let r = this.resolveBadgeAssets(!!t.isMetallic);
    let a = this.getLayer(LevelDetailsRenderer.LEVEL_DETAILS_ASSET_NAMES.background);
    let s = new LevelBadgePainter(r, {
      height: LevelDetailsRenderer.BADGE_HEIGHT,
      width: LevelDetailsRenderer.BADGE_WIDTH,
      x: LevelDetailsRenderer.BADGE_X,
      y: LevelDetailsRenderer.BADGE_Y,
    });
    return new LevelDetailsConfigPrebake(
      a,
      s,
      new LevelDetailsNumberPainter(this.getLayer(LevelDetailsRenderer.LEVEL_DETAILS_ASSET_NAMES.numbersSmall)),
    );
  }
  resolveBadgeAssets(e) {
    let t = LevelDetailsRenderer.LEVEL_DETAILS_ASSET_NAMES;
    return {
      background: null,
      darkening: this.getLayer(e ? t.darkeningMetallic : t.darkening),
      frame: this.getLayer(t.frame),
      lighting: this.getLayer(e ? t.lightingMetallic : t.lighting),
      numbers: this.getLayer(t.numbers),
    };
  }
  getLayer(e) {
    let t = this._context.assetProvider?.getBitmapData(e);
    if (t == null) throw new Error("Missing Variable FX level details layer '" + e + "'.");
    return t;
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
        let r = this.digitCount;
        let a = this._prebake.getBackgroundPrebake(r, this.frameWidth);
        let s = this._progressRenderer.frame.bitmapData;
        let o = this.getCurrentBadgeRender();
        let d = this.createCurrentNumberRenderPlan();
        try {
          t.clear(0);
          t.drawLayer(a.bitmapData, 0, 0, BlendMode.NORMAL, 255);
          if (s != null) {
            t.drawLayer(s, this.progressX, LevelDetailsRenderer.BAR_Y, BlendMode.NORMAL, 255);
          }
          this._prebake.numberPainter.draw(t, d, this.resolveNumberX(d), LevelDetailsRenderer.NUMBER_Y);
          this._prebake.badgePainter.drawBadge(
            t,
            o,
            this.levelText,
            LevelDetailsRenderer.BADGE_X,
            LevelDetailsRenderer.BADGE_Y,
          );
          this._lastRenderedDigitCount = r;
          this._lastRenderedNumberKey = d.key;
        } finally {
          if (a.ownsPrebake === true) {
            a.bitmapData.dispose();
          }
        }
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
  hasFinalNumberRenderChange() {
    return (
      this._numberProgress.isAtTarget(this._levelProgress.displayedPath) &&
      this.createCurrentNumberRenderPlan().key !== this._lastRenderedNumberKey
    );
  }
  createCurrentNumberRenderPlan() {
    let e = this._numberProgress.resolveDisplay(this._levelProgress.displayedPath);
    return this._prebake.numberPainter.createRenderPlan(e.currentText, e.maxText, this.progressFrameWidth);
  }
  resolveNumberX(e) {
    return this.progressX + (((this.progressFrameWidth - (e.width | 0)) / 2) | 0);
  }
  updateProgressRendererData(e, t) {
    this._progressRenderer.updateData(this.createProgressRendererContext(e), t);
  }
  createProgressRendererConfig(e) {
    let t =
      e.config.color === VariableFxColorType.DYNAMIC_LEVELLING ? VariableFxColorType.DYNAMIC_DELEGATED : e.config.color;
    return new VariableFxConfigData(
      "progress_bar",
      VariableFxRendererType.CLASSIC_MINI_PROGRESS,
      VariableFxRendererType.CLASSIC_MINI_PROGRESS,
      e.config.width,
      t,
      0,
      1,
      this.createProgressRendererConfigExtra(e),
      e.config.categoryId,
      e.config.variableFxStyleId,
      VariableFxRendererType.CLASSIC_MINI_PROGRESS_ID,
    );
  }
  createProgressRendererConfigExtra(e) {
    let t = new HabboMap();
    let r = VariableFxColorType.readExtra(e.config.extra, "color");
    let a = VariableFxColorType.readExtra(e.config.extra, "metallic");
    if (r != null) {
      t.add("color", r);
    }
    if (a != null) {
      t.add("metallic", a);
    }
    return t;
  }
  createProgressRendererContext(e) {
    let t = this._levelProgress.displayedProgress;
    return new VariableFxRendererContext(
      e.assetProvider,
      this._progressRendererConfig,
      new VariableFxStatusData(t, null, null, this.createProgressRendererStatusExtra(), true),
      0,
      1,
      t,
      e.rendererRegistry,
    );
  }
  updateLevelProgressTarget(e, t, r) {
    if (!this._levelProgressInitialized || e.status.isInitialize) {
      this._levelProgress.snapTo(t, r);
      this._levelProgressInitialized = true;
      return;
    }
    this._levelProgress.setTarget(t, r);
  }
  updateNumberProgressTarget(e, t) {
    let r = { maxValue: e.effectiveMaxValue, pathSample: t, value: Math.min(e.effectiveMaxValue, e.status.value) };
    if (e.status.isInitialize) {
      this._numberProgress.snapTo(r);
      return;
    }
    this._numberProgress.setTarget(r, this._levelProgress.displayedPath);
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
  createProgressRendererStatusExtra() {
    let e = new HabboMap();
    if (this._progressRendererConfig.color !== VariableFxColorType.DYNAMIC_DELEGATED) {
      let t =
        this._progressRendererConfig.color === VariableFxColorType.DYNAMIC_TEAM_COLOR
          ? VariableFxColorType.readExtra(this._context.status.extra, "delegated_color")
          : null;
      if (t != null) {
        e.add("delegated_color", t);
      }
      return e;
    }
    e.add("delegated_color", this.formatRgbHex(this.displayedFrameArgb & 16777215));
    return e;
  }
  resolveClassicProgressBarFrameWidth(e) {
    switch (e) {
      case VariableFxWidth.EXTRA_SMALL:
        return 29;
      case VariableFxWidth.SMALL:
        return 45;
      case VariableFxWidth.MEDIUM:
        return 61;
      case VariableFxWidth.LARGE:
        return 77;
      case VariableFxWidth.EXTRA_LARGE:
        return 93;
      default:
        return 61;
    }
  }
  formatRgbHex(e) {
    let t = (e & 16777215).toString(16);
    for (; t.length < 6;) t = "0" + t;
    return "#" + t;
  }
};
