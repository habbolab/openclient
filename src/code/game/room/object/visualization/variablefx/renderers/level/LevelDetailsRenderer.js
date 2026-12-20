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
  constructor(context) {
    this._context = context;
    this._prebake = VariableFxConfigRendererPrebake.getOrCreate(context.config, () => this.createPrebake(context));
    this._progressRendererConfig = this._prebake.getOrCreateProgressRendererConfig(() =>
      this.createProgressRendererConfig(context),
    );
    this._progressRenderer = new ClassicMiniProgressBarRenderer(this.createProgressRendererContext(context));
  }
  get frame() {
    return this._frame;
  }
  get isContinuous() {
    return this._progressRenderer.isContinuous;
  }
  updateData(context, timeMs) {
    this._context = context;
    let levelProgressSample = this.resolveLevelProgressSample(context);
    this.updateLevelProgressTarget(context, levelProgressSample, timeMs);
    this.updateNumberProgressTarget(context, levelProgressSample);
    this.updateProgressRendererData(context, timeMs);
  }
  needsUpdate(timeMs) {
    return this.isConfigPrebakeDisposed()
      ? false
      : this._levelProgress.needsUpdate(timeMs, this.levelProgressPathPixelScale) ||
          this._progressRenderer.needsUpdate(timeMs) ||
          this.hasRenderChange() ||
          this.hasFinalNumberRenderChange();
  }
  update(timeMs) {
    return this.isConfigPrebakeDisposed() ||
      (this._levelProgress.update(timeMs) && this.updateProgressRendererData(this._context, timeMs),
      !this._progressRenderer.update(timeMs) && !this.hasRenderChange() && !this.hasFinalNumberRenderChange())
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
  createPrebake(variableFxRendererContext) {
    let paintColor = VariableFxColorType.resolvePaintColor(
      variableFxRendererContext.config.color,
      variableFxRendererContext.config.extra,
    );
    let badgeAssets = this.resolveBadgeAssets(!!paintColor.isMetallic);
    let layer = this.getLayer(LevelDetailsRenderer.LEVEL_DETAILS_ASSET_NAMES.background);
    let levelBadgePainter = new LevelBadgePainter(badgeAssets, {
      height: LevelDetailsRenderer.BADGE_HEIGHT,
      width: LevelDetailsRenderer.BADGE_WIDTH,
      x: LevelDetailsRenderer.BADGE_X,
      y: LevelDetailsRenderer.BADGE_Y,
    });
    return new LevelDetailsConfigPrebake(
      layer,
      levelBadgePainter,
      new LevelDetailsNumberPainter(this.getLayer(LevelDetailsRenderer.LEVEL_DETAILS_ASSET_NAMES.numbersSmall)),
    );
  }
  resolveBadgeAssets(isMetallic) {
    let LEVEL_DETAILS_ASSET_NAMES = LevelDetailsRenderer.LEVEL_DETAILS_ASSET_NAMES;
    return {
      background: null,
      darkening: this.getLayer(
        isMetallic ? LEVEL_DETAILS_ASSET_NAMES.darkeningMetallic : LEVEL_DETAILS_ASSET_NAMES.darkening,
      ),
      frame: this.getLayer(LEVEL_DETAILS_ASSET_NAMES.frame),
      lighting: this.getLayer(
        isMetallic ? LEVEL_DETAILS_ASSET_NAMES.lightingMetallic : LEVEL_DETAILS_ASSET_NAMES.lighting,
      ),
      numbers: this.getLayer(LEVEL_DETAILS_ASSET_NAMES.numbers),
    };
  }
  getLayer(assetName) {
    let bitmapData = this._context.assetProvider?.getBitmapData(assetName);
    if (bitmapData == null) throw new Error("Missing Variable FX level details layer '" + assetName + "'.");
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
        let digitCount = this.digitCount;
        let backgroundPrebake = this._prebake.getBackgroundPrebake(digitCount, this.frameWidth);
        let progressBitmapData = this._progressRenderer.frame.bitmapData;
        let currentBadgeRender = this.getCurrentBadgeRender();
        let currentNumberRenderPlan = this.createCurrentNumberRenderPlan();
        try {
          variableFxBitmapComposer.clear(0);
          variableFxBitmapComposer.drawLayer(backgroundPrebake.bitmapData, 0, 0, BlendMode.NORMAL, 255);
          if (progressBitmapData != null) {
            variableFxBitmapComposer.drawLayer(
              progressBitmapData,
              this.progressX,
              LevelDetailsRenderer.BAR_Y,
              BlendMode.NORMAL,
              255,
            );
          }
          this._prebake.numberPainter.draw(
            variableFxBitmapComposer,
            currentNumberRenderPlan,
            this.resolveNumberX(currentNumberRenderPlan),
            LevelDetailsRenderer.NUMBER_Y,
          );
          this._prebake.badgePainter.drawBadge(
            variableFxBitmapComposer,
            currentBadgeRender,
            this.levelText,
            LevelDetailsRenderer.BADGE_X,
            LevelDetailsRenderer.BADGE_Y,
          );
          this._lastRenderedDigitCount = digitCount;
          this._lastRenderedNumberKey = currentNumberRenderPlan.key;
        } finally {
          if (backgroundPrebake.ownsPrebake === true) {
            backgroundPrebake.bitmapData.dispose();
          }
        }
      } finally {
        bitmapData.unlock();
      }
    }
  }
  getCurrentBadgeRender() {
    let badgeKey = this.digitCount + ":" + String(this.displayedFrameArgb);
    return this._badgeRender != null && this._badgeRenderKey === badgeKey
      ? this._badgeRender
      : (this.disposeCurrentBadgeRender(),
        (this._badgeRender = this._prebake.badgePainter.createBadgeRender(this.digitCount, this.displayedFrameArgb)),
        (this._badgeRenderKey = badgeKey),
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
    let display = this._numberProgress.resolveDisplay(this._levelProgress.displayedPath);
    return this._prebake.numberPainter.createRenderPlan(display.currentText, display.maxText, this.progressFrameWidth);
  }
  resolveNumberX(renderPlan) {
    return this.progressX + (((this.progressFrameWidth - (renderPlan.width | 0)) / 2) | 0);
  }
  updateProgressRendererData(variableFxRendererContext, timeMs) {
    this._progressRenderer.updateData(this.createProgressRendererContext(variableFxRendererContext), timeMs);
  }
  createProgressRendererConfig(variableFxRendererContext) {
    let color =
      variableFxRendererContext.config.color === VariableFxColorType.DYNAMIC_LEVELLING
        ? VariableFxColorType.DYNAMIC_DELEGATED
        : variableFxRendererContext.config.color;
    return new VariableFxConfigData(
      "progress_bar",
      VariableFxRendererType.CLASSIC_MINI_PROGRESS,
      VariableFxRendererType.CLASSIC_MINI_PROGRESS,
      variableFxRendererContext.config.width,
      color,
      0,
      1,
      this.createProgressRendererConfigExtra(variableFxRendererContext),
      variableFxRendererContext.config.categoryId,
      variableFxRendererContext.config.variableFxStyleId,
      VariableFxRendererType.CLASSIC_MINI_PROGRESS_ID,
    );
  }
  createProgressRendererConfigExtra(variableFxRendererContext) {
    let habboMap = new HabboMap();
    let colorExtra = VariableFxColorType.readExtra(variableFxRendererContext.config.extra, "color");
    let metallicExtra = VariableFxColorType.readExtra(variableFxRendererContext.config.extra, "metallic");
    if (colorExtra != null) {
      habboMap.add("color", colorExtra);
    }
    if (metallicExtra != null) {
      habboMap.add("metallic", metallicExtra);
    }
    return habboMap;
  }
  createProgressRendererContext(variableFxRendererContext) {
    let displayedProgress = this._levelProgress.displayedProgress;
    return new VariableFxRendererContext(
      variableFxRendererContext.assetProvider,
      this._progressRendererConfig,
      new VariableFxStatusData(displayedProgress, null, null, this.createProgressRendererStatusExtra(), true),
      0,
      1,
      displayedProgress,
      variableFxRendererContext.rendererRegistry,
    );
  }
  updateLevelProgressTarget(variableFxRendererContext, levelProgressPathSample, timeMs) {
    if (!this._levelProgressInitialized || variableFxRendererContext.status.isInitialize) {
      this._levelProgress.snapTo(levelProgressPathSample, timeMs);
      this._levelProgressInitialized = true;
      return;
    }
    this._levelProgress.setTarget(levelProgressPathSample, timeMs);
  }
  updateNumberProgressTarget(variableFxRendererContext, levelProgressPathSample) {
    let numberTarget = {
      maxValue: variableFxRendererContext.effectiveMaxValue,
      pathSample: levelProgressPathSample,
      value: Math.min(variableFxRendererContext.effectiveMaxValue, variableFxRendererContext.status.value),
    };
    if (variableFxRendererContext.status.isInitialize) {
      this._numberProgress.snapTo(numberTarget);
      return;
    }
    this._numberProgress.setTarget(numberTarget, this._levelProgress.displayedPath);
  }
  resolveLevelProgressSample(variableFxRendererContext) {
    let currentLevel = Number(VariableFxColorType.readExtra(variableFxRendererContext.status.extra, "current_level"));
    let maxLevel = Number(VariableFxColorType.readExtra(variableFxRendererContext.status.extra, "max_level"));
    let isMaxed =
      String(VariableFxColorType.readExtra(variableFxRendererContext.status.extra, "is_maxed")).toLowerCase() ===
      "true";
    let progress = LevelProgressPathAnimator.resolveLevelProgressSampleProgress(
      variableFxRendererContext.progress,
      variableFxRendererContext.status.value,
      variableFxRendererContext.effectiveMinValue,
      variableFxRendererContext.effectiveMaxValue,
      isMaxed,
    );
    return new LevelProgressPathSample(currentLevel, progress, isMaxed, Number.isFinite(maxLevel) ? maxLevel : null);
  }
  createDisplayedLevelStatusExtra() {
    let habboMap = new HabboMap();
    habboMap.add("max_level", VariableFxColorType.readExtra(this._context.status.extra, "max_level"));
    habboMap.add("is_maxed", VariableFxColorType.readExtra(this._context.status.extra, "is_maxed"));
    habboMap.add("current_level", String(this._levelProgress.displayedLevel));
    let delegatedColor = VariableFxColorType.readExtra(this._context.status.extra, "delegated_color");
    if (delegatedColor != null) {
      habboMap.add("delegated_color", delegatedColor);
    }
    return habboMap;
  }
  createProgressRendererStatusExtra() {
    let habboMap = new HabboMap();
    if (this._progressRendererConfig.color !== VariableFxColorType.DYNAMIC_DELEGATED) {
      let delegatedColor =
        this._progressRendererConfig.color === VariableFxColorType.DYNAMIC_TEAM_COLOR
          ? VariableFxColorType.readExtra(this._context.status.extra, "delegated_color")
          : null;
      if (delegatedColor != null) {
        habboMap.add("delegated_color", delegatedColor);
      }
      return habboMap;
    }
    habboMap.add("delegated_color", this.formatRgbHex(this.displayedFrameArgb & 16777215));
    return habboMap;
  }
  resolveClassicProgressBarFrameWidth(width) {
    switch (width) {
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
  formatRgbHex(rgb) {
    let hex = (rgb & 16777215).toString(16);
    for (; hex.length < 6;) hex = "0" + hex;
    return "#" + hex;
  }
};
