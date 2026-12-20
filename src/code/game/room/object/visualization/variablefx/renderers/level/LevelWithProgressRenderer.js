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
  updateData(context, timeMs) {
    this._context = context;
    this.updateLevelProgressTarget(context, timeMs);
    this.updateProgressRendererData(context, timeMs);
  }
  needsUpdate(timeMs) {
    return this.isConfigPrebakeDisposed()
      ? false
      : this._levelProgress.needsUpdate(timeMs, this.levelProgressPathPixelScale) ||
          (this._progressRenderer != null && this._progressRenderer.needsUpdate(timeMs)) ||
          this.hasRenderChange();
  }
  update(timeMs) {
    return this.isConfigPrebakeDisposed() ||
      (this._levelProgress.update(timeMs) && this.updateProgressRendererData(this._context, timeMs),
      !(this._progressRenderer != null && this._progressRenderer.update(timeMs)) && !this.hasRenderChange())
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
    let progressFrameWidth = this._progressRenderer == null ? 0 : this._progressRenderer.frame.width;
    return progressFrameWidth <= 0 ? this.badgeWidth : this.progressX + progressFrameWidth;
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
    let progressFrameHeight = this._progressRenderer == null ? 0 : this._progressRenderer.frame.height;
    return progressFrameHeight <= 0 ? 0 : Math.max(0, ((this.frameHeight - progressFrameHeight) / 2) | 0);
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
    let paintColor = VariableFxColorType.resolvePaintColor(
      variableFxRendererContext.config.color,
      variableFxRendererContext.config.extra,
    );
    let assets = this.resolveAssets(variableFxRendererContext, !!paintColor.isMetallic);
    return new LevelWithProgressConfigPrebake(
      new LevelBadgePainter(assets, { height: LevelWithProgressRenderer.FRAME_HEIGHT, width: 21, x: 0, y: 0 }),
    );
  }
  resolveAssets(variableFxRendererContext, isMetallic) {
    let LEVEL_WITH_PROGRESS_ASSET_NAMES = LevelWithProgressRenderer.LEVEL_WITH_PROGRESS_ASSET_NAMES;
    return {
      background: this.getLayer(variableFxRendererContext, LEVEL_WITH_PROGRESS_ASSET_NAMES.background),
      darkening: this.getLayer(
        variableFxRendererContext,
        isMetallic ? LEVEL_WITH_PROGRESS_ASSET_NAMES.darkeningMetallic : LEVEL_WITH_PROGRESS_ASSET_NAMES.darkening,
      ),
      frame: this.getLayer(variableFxRendererContext, LEVEL_WITH_PROGRESS_ASSET_NAMES.frame),
      lighting: this.getLayer(
        variableFxRendererContext,
        isMetallic ? LEVEL_WITH_PROGRESS_ASSET_NAMES.lightingMetallic : LEVEL_WITH_PROGRESS_ASSET_NAMES.lighting,
      ),
      numbers: this.getLayer(variableFxRendererContext, LEVEL_WITH_PROGRESS_ASSET_NAMES.numbers),
    };
  }
  getLayer(variableFxRendererContext, assetName) {
    let bitmapData = variableFxRendererContext.assetProvider?.getBitmapData(assetName);
    if (bitmapData == null) throw new Error("Missing Variable FX level with progress layer '" + assetName + "'.");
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
        let progressBitmap = this._progressRenderer == null ? null : this._progressRenderer.frame.bitmapData;
        let currentBadgeRender = this.getCurrentBadgeRender();
        variableFxBitmapComposer.clear(0);
        if (progressBitmap != null) {
          variableFxBitmapComposer.drawLayer(progressBitmap, this.progressX, this.progressY, BlendMode.NORMAL, 255);
        }
        this._prebake.badgePainter.drawBadge(variableFxBitmapComposer, currentBadgeRender, this.levelText, 0, 0);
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
  initializeProgressRenderer(variableFxRendererContext) {
    let subRendererId = this.resolveSubRendererId(variableFxRendererContext);
    let subRendererType = subRendererId == null ? null : VariableFxRendererType.resolveById(subRendererId | 0);
    if (
      subRendererId == null ||
      subRendererType == null ||
      subRendererType === variableFxRendererContext.config.renderer
    )
      return;
    let subRendererFactory = this.resolveSubRendererFactory(
      variableFxRendererContext,
      subRendererId | 0,
      subRendererType,
    );
    if (subRendererFactory != null) {
      this._progressRendererConfig = this._prebake.getOrCreateProgressRendererConfig(() =>
        this.createProgressRendererConfig(variableFxRendererContext, subRendererId | 0, subRendererType),
      );
      this._progressRenderer = subRendererFactory(this.createProgressRendererContext(variableFxRendererContext));
    }
  }
  updateProgressRendererData(variableFxRendererContext, timeMs) {
    if (this._progressRenderer != null) {
      this._progressRenderer.updateData(this.createProgressRendererContext(variableFxRendererContext), timeMs);
    }
  }
  resolveSubRendererId(variableFxRendererContext) {
    let extraValue = VariableFxColorType.readExtra(variableFxRendererContext.config.extra, "sub_renderer");
    if (extraValue == null || extraValue.length === 0) return null;
    let subRendererId = Number(extraValue);
    return Number.isFinite(subRendererId) ? subRendererId | 0 : null;
  }
  resolveSubRendererFactory(variableFxRendererContext, subRendererId, subRendererType) {
    return variableFxRendererContext.rendererRegistry == null
      ? null
      : variableFxRendererContext.rendererRegistry.resolveByServerRenderer(subRendererId) ||
          variableFxRendererContext.rendererRegistry.resolve("progress_bar", subRendererType);
  }
  createProgressRendererConfig(variableFxRendererContext, subRendererId, subRendererType) {
    let color =
      variableFxRendererContext.config.color === VariableFxColorType.DYNAMIC_LEVELLING
        ? VariableFxColorType.DYNAMIC_DELEGATED
        : variableFxRendererContext.config.color;
    return new VariableFxConfigData(
      "progress_bar",
      subRendererType,
      subRendererType,
      variableFxRendererContext.config.width,
      color,
      0,
      1,
      variableFxRendererContext.config.extra,
      variableFxRendererContext.config.categoryId,
      variableFxRendererContext.config.variableFxStyleId,
      subRendererId,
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
  updateLevelProgressTarget(variableFxRendererContext, timeMs) {
    let levelProgressSample = this.resolveLevelProgressSample(variableFxRendererContext);
    if (!this._levelProgressInitialized || variableFxRendererContext.status.isInitialize) {
      this._levelProgress.snapTo(levelProgressSample, timeMs);
      this._levelProgressInitialized = true;
      return;
    }
    this._levelProgress.setTarget(levelProgressSample, timeMs);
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
  createProgressRendererStatusExtra(variableFxConfigData) {
    let habboMap = new HabboMap();
    if (variableFxConfigData.color !== VariableFxColorType.DYNAMIC_DELEGATED) {
      let delegatedColor =
        variableFxConfigData.color === VariableFxColorType.DYNAMIC_TEAM_COLOR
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
  formatRgbHex(rgb) {
    let hex = (rgb & 16777215).toString(16);
    for (; hex.length < 6;) hex = "0" + hex;
    return "#" + hex;
  }
};
