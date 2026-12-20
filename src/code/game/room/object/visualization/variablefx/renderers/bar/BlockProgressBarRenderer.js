var BlockProgressBarRenderer = class BlockProgressBarRenderer extends BarVariableFxRendererBase {
  static {
    __name(this, "BlockProgressBarRenderer");
  }
  static BLOCK_BAR_ASSET_NAMES = {
    background: "variablefx_block_bar_background",
    bar: "variablefx_block_bar_fill",
    darkening: "variablefx_block_bar_darkening",
    lighting: "variablefx_block_bar_lighting",
    metallic: "variablefx_block_bar_metallic",
    splitters: "variablefx_block_bar_splitters",
  };
  static BLOCK_WIDTH = 7;
  static SPLITTER_WIDTH = 1;
  static FRAME_SIDE_WIDTH = 3;
  static FRAME_HEIGHT = 13;
  static FILL_Y = 3;
  static FILL_HEIGHT = 7;
  static BLOCK_STEP_WIDTH = BlockProgressBarRenderer.BLOCK_WIDTH + BlockProgressBarRenderer.SPLITTER_WIDTH;
  _assets;
  _backgroundPrebake;
  _barCache = null;
  _barCacheFillArgb = -1;
  _barPrebake;
  _foregroundPrebake;
  _iconLayout;
  _layout;
  constructor(variableFxRendererContext) {
    super(variableFxRendererContext);
    let data = VariableFxConfigRendererPrebake.getOrCreate(variableFxRendererContext.config, () =>
      this.createPrebake(variableFxRendererContext),
    ).data;
    this._assets = data.assets;
    this._backgroundPrebake = data.backgroundPrebake;
    this._barPrebake = data.barPrebake;
    this._foregroundPrebake = data.foregroundPrebake;
    this._iconLayout = data.iconLayout;
    this._layout = data.layout;
    if (this._barPrebake == null) {
      this._barCache = this.createTransparentBitmap(this._iconLayout.frameWidth, this._iconLayout.frameHeight);
    }
  }
  get frameWidth() {
    return this._iconLayout.frameWidth;
  }
  get frameHeight() {
    return this._iconLayout.frameHeight;
  }
  get progressPixelWidth() {
    return this._layout.fillWidth | 0;
  }
  createFrameBitmap(width, height) {
    return this.createTransparentBitmap(width, height);
  }
  renderFrame(time) {
    let bitmapData = this.mutableFrame.bitmapData;
    if (bitmapData != null) {
      bitmapData.lock();
      try {
        let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
        let filledPixelWidth = this.calculateFilledPixelWidth();
        variableFxBitmapComposer.drawLayer(this._backgroundPrebake, 0, 0, BlendMode.NORMAL, 255);
        if (filledPixelWidth > 0) {
          variableFxBitmapComposer.drawLayer(
            this.resolveBarPrebakeOrCache(),
            0,
            0,
            BlendMode.NORMAL,
            255,
            this.resolveProgressClip(filledPixelWidth),
          );
        }
        variableFxBitmapComposer.drawLayer(this._foregroundPrebake, 0, 0, BlendMode.NORMAL, 255);
      } finally {
        bitmapData.unlock();
      }
    }
  }
  dispose() {
    super.dispose();
    this._barCache?.dispose();
    this._barCache = null;
  }
  static resolveBlockProgressBarBlockCount(width, map) {
    return VariableFxSegmentedProgress.resolveSegmentCount(width, map, this.resolveDefaultBlockProgressBarBlockCount);
  }
  static resolveDefaultBlockProgressBarBlockCount(width) {
    switch (width) {
      case VariableFxWidth.EXTRA_SMALL:
        return 3;
      case VariableFxWidth.SMALL:
        return 4;
      case VariableFxWidth.LARGE:
        return 8;
      case VariableFxWidth.EXTRA_LARGE:
        return 10;
      default:
        return 6;
    }
  }
  createPrebake(variableFxRendererContext) {
    let layout = this.resolveLayout(variableFxRendererContext.config.width, variableFxRendererContext.config.extra);
    let assets = this.resolveAssets();
    let icon = VariableFxConfiguredIcon.resolve(variableFxRendererContext);
    let iconLayout = this.resolveIconOverlayLayout(layout, icon);
    let paintColor = VariableFxColorType.resolvePaintColor(
      variableFxRendererContext.config.color,
      variableFxRendererContext.config.extra,
    );
    let transparentBitmap = this.createTransparentBitmap(iconLayout.frameWidth, iconLayout.frameHeight);
    let foregroundBitmap = this.createTransparentBitmap(iconLayout.frameWidth, iconLayout.frameHeight);
    let barPrebake = VariableFxColorType.isDynamicPaintColor(variableFxRendererContext.config.color)
      ? null
      : this.createTransparentBitmap(iconLayout.frameWidth, iconLayout.frameHeight);
    this.prebakeBackground(transparentBitmap, assets, layout, iconLayout);
    this.prebakeForeground(foregroundBitmap, assets, layout, iconLayout, icon);
    if (barPrebake != null) {
      this.drawBarBitmap(barPrebake, (4278190080 | paintColor.rgb) >>> 0, assets, layout, iconLayout);
    }
    return new VariableFxGenericRendererPrebake(
      {
        assets,
        backgroundPrebake: transparentBitmap,
        barPrebake,
        foregroundPrebake: foregroundBitmap,
        iconLayout,
        layout,
      },
      () => {
        transparentBitmap.dispose();
        foregroundBitmap.dispose();
        barPrebake?.dispose();
      },
    );
  }
  prebakeBackground(bitmapData, assets, layout, variableFxIconOverlayLayout) {
    bitmapData.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
      variableFxBitmapComposer.clear(0);
      variableFxBitmapComposer.drawThreeSlice(
        assets.background,
        VariableFxBarSliceUtils.resolveBackgroundSliceLeftWidth(layout),
        VariableFxBarSliceUtils.resolveBackgroundSliceRightWidth(layout),
        layout.width,
        variableFxIconOverlayLayout.contentX,
        variableFxIconOverlayLayout.contentY,
        BlendMode.NORMAL,
        255,
      );
    } finally {
      bitmapData.unlock();
    }
  }
  prebakeForeground(bitmapData, assets, layout, variableFxIconOverlayLayout, variableFxConfiguredIcon) {
    bitmapData.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
      variableFxBitmapComposer.clear(0);
      this.drawSplitters(
        variableFxBitmapComposer,
        assets.splitters,
        variableFxIconOverlayLayout.contentX,
        variableFxIconOverlayLayout.contentY,
        layout,
      );
      if (variableFxConfiguredIcon != null) {
        variableFxBitmapComposer.drawLayer(
          variableFxConfiguredIcon.bitmapData,
          variableFxIconOverlayLayout.iconX,
          variableFxIconOverlayLayout.iconY,
          BlendMode.NORMAL,
          255,
        );
      }
    } finally {
      bitmapData.unlock();
    }
  }
  resolveBarPrebakeOrCache() {
    return this._barPrebake != null
      ? this._barPrebake
      : (this._barCacheFillArgb !== (this.displayedFillArgb | 0) &&
          ((this._barCacheFillArgb = this.displayedFillArgb | 0),
          this.drawBarBitmap(this._barCache, this.displayedFillArgb, this._assets, this._layout, this._iconLayout)),
        this._barCache);
  }
  drawBarBitmap(bitmapData, fillArgb, assets, layout, variableFxIconOverlayLayout) {
    let contentX = variableFxIconOverlayLayout.contentX;
    let contentY = variableFxIconOverlayLayout.contentY;
    let progressClip = this.resolveProgressClip(layout.fillWidth, layout, variableFxIconOverlayLayout);
    bitmapData.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
      variableFxBitmapComposer.clear(0);
      variableFxBitmapComposer.fillRect(
        contentX + (layout.fillX | 0),
        contentY + (layout.fillY | 0),
        layout.fillWidth,
        layout.fillHeight,
        fillArgb,
      );
      this.drawRepeatedFillLayer(
        variableFxBitmapComposer,
        assets.bar,
        BlendMode.MULTIPLY,
        contentX,
        contentY,
        progressClip,
        layout,
      );
      if (assets.metallic != null) {
        this.drawRepeatedFillLayer(
          variableFxBitmapComposer,
          assets.metallic,
          BlendMode.NORMAL,
          contentX,
          contentY,
          progressClip,
          layout,
        );
      }
      for (let overlay of assets.overlays)
        this.drawRepeatedFillLayer(
          variableFxBitmapComposer,
          overlay.layer,
          overlay.blendMode,
          contentX,
          contentY,
          progressClip,
          layout,
        );
    } finally {
      bitmapData.unlock();
    }
  }
  drawRepeatedFillLayer(
    variableFxBitmapComposer,
    bitmapData,
    blendMode,
    contentX,
    contentY,
    variableFxClipRect,
    layout,
  ) {
    if (!(variableFxClipRect.width <= 0)) {
      variableFxBitmapComposer.drawTiledChunk(
        bitmapData,
        new VariableFxClipRect(0, 0, BlockProgressBarRenderer.BLOCK_STEP_WIDTH, layout.fillHeight),
        contentX + (layout.fillX | 0),
        contentY + (layout.fillY | 0),
        layout.fillWidth,
        layout.fillHeight,
        blendMode,
        255,
        variableFxClipRect,
      );
    }
  }
  drawSplitters(variableFxBitmapComposer, bitmapData, contentX, contentY, layout) {
    for (let i = 1; i <= (layout.blockCount | 0); i++) {
      let splitterX =
        contentX + (layout.fillX | 0) + i * BlockProgressBarRenderer.BLOCK_STEP_WIDTH - (layout.splitterWidth | 0);
      variableFxBitmapComposer.drawTiledChunk(
        bitmapData,
        new VariableFxClipRect(0, layout.fillY, layout.splitterWidth, layout.fillHeight),
        splitterX,
        contentY + (layout.fillY | 0),
        layout.splitterWidth,
        layout.fillHeight,
        BlendMode.NORMAL,
        255,
      );
    }
  }
  resolveProgressClip(fillWidth, layout = this._layout, variableFxIconOverlayLayout = this._iconLayout) {
    return new VariableFxClipRect(
      variableFxIconOverlayLayout.contentX + (layout.fillX | 0),
      variableFxIconOverlayLayout.contentY + (layout.fillY | 0),
      fillWidth,
      layout.fillHeight,
    );
  }
  resolveAssets() {
    let isMetallic = VariableFxColorType.resolvePaintColor(
      this.context.config.color,
      this.context.config.extra,
    ).isMetallic;
    let BLOCK_BAR_ASSET_NAMES = BlockProgressBarRenderer.BLOCK_BAR_ASSET_NAMES;
    let layer = this.getLayer(BLOCK_BAR_ASSET_NAMES.darkening);
    let lightingLayer = this.getLayer(BLOCK_BAR_ASSET_NAMES.lighting);
    return {
      background: this.getLayer(BLOCK_BAR_ASSET_NAMES.background),
      bar: this.getLayer(BLOCK_BAR_ASSET_NAMES.bar),
      metallic: isMetallic ? this.getLayer(BLOCK_BAR_ASSET_NAMES.metallic) : null,
      splitters: this.getLayer(BLOCK_BAR_ASSET_NAMES.splitters),
      overlays: isMetallic
        ? [
            { blendMode: BlendMode.ADD, layer: lightingLayer },
            { blendMode: BlendMode.MULTIPLY, layer },
            { blendMode: BlendMode.ADD, layer: lightingLayer },
            { blendMode: BlendMode.MULTIPLY, layer },
          ]
        : [
            { blendMode: BlendMode.MULTIPLY, layer },
            { blendMode: BlendMode.ADD, layer: lightingLayer },
          ],
    };
  }
  getLayer(assetName) {
    let bitmapData = this.context.assetProvider?.getBitmapData(assetName);
    if (bitmapData == null) throw new Error("Missing Variable FX block progress bar layer '" + assetName + "'.");
    return bitmapData;
  }
  resolveIconOverlayLayout(layout, variableFxConfiguredIcon) {
    return VariableFxConfiguredIcon.resolveBarIconOverlayLayout(
      layout.width,
      layout.height,
      variableFxConfiguredIcon,
      VariableFxConfiguredIcon.resolveAlignment(this.context),
    );
  }
  resolveLayout(width, map) {
    let blockCount = BlockProgressBarRenderer.resolveBlockProgressBarBlockCount(width, map);
    let fillWidth =
      blockCount * BlockProgressBarRenderer.BLOCK_WIDTH + (blockCount - 1) * BlockProgressBarRenderer.SPLITTER_WIDTH;
    return {
      blockCount,
      blockWidth: BlockProgressBarRenderer.BLOCK_WIDTH,
      fillHeight: BlockProgressBarRenderer.FILL_HEIGHT,
      fillWidth,
      fillX: BlockProgressBarRenderer.FRAME_SIDE_WIDTH,
      fillY: BlockProgressBarRenderer.FILL_Y,
      height: BlockProgressBarRenderer.FRAME_HEIGHT,
      sliceLeftWidth: BlockProgressBarRenderer.FRAME_SIDE_WIDTH,
      sliceRightWidth: BlockProgressBarRenderer.FRAME_SIDE_WIDTH,
      splitterWidth: BlockProgressBarRenderer.SPLITTER_WIDTH,
      width: fillWidth + BlockProgressBarRenderer.FRAME_SIDE_WIDTH * 2,
    };
  }
  createTransparentBitmap(width, height) {
    return new BitmapData(width, height, true, 0);
  }
};
