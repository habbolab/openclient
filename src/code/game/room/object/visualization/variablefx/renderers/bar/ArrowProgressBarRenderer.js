var ArrowProgressBarRenderer = class ArrowProgressBarRenderer extends BarVariableFxRendererBase {
  static {
    __name(this, "ArrowProgressBarRenderer");
  }
  static ARROW_BAR_ASSET_NAMES = {
    background: "variablefx_arrow_bar_background",
    barChunk: "variablefx_arrow_bar_chunk",
    darkening: "variablefx_arrow_bar_darkening",
    lighting: "variablefx_arrow_bar_lighting",
    metallic: "variablefx_arrow_bar_metallic",
    splitter: "variablefx_arrow_bar_splitter",
    splitterLeft: "variablefx_arrow_bar_splitter_left",
  };
  static FRAME_HEIGHT = 13;
  static FRAME_SIDE_WIDTH = 3;
  static FILL_Y = 3;
  static FILL_HEIGHT = 7;
  static ARROW_WIDTH = 9;
  static BAR_CHUNK_WIDTH = 11;
  static FIRST_SPLITTER_X = 7;
  _assets;
  _backgroundPrebake;
  _barCache = null;
  _barCacheFillArgb = -1;
  _barPrebake;
  _foregroundPrebake;
  _iconLayout;
  _layout;
  _overlays;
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
    this._overlays = data.overlays;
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
            this.createFillClip(filledPixelWidth),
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
  static resolveArrowProgressBarArrowCount(width, map) {
    return VariableFxSegmentedProgress.resolveSegmentCount(width, map, this.resolveDefaultArrowProgressBarArrowCount);
  }
  static resolveArrowProgressBarFrameWidth(width, map) {
    return this.FRAME_SIDE_WIDTH * 2 + this.resolveArrowProgressBarArrowCount(width, map) * this.ARROW_WIDTH;
  }
  static resolveDefaultArrowProgressBarArrowCount(width) {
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
    let overlays = this.resolveOverlays(assets, paintColor.isMetallic);
    let transparentBitmap = this.createTransparentBitmap(iconLayout.frameWidth, iconLayout.frameHeight);
    let transparentBitmap2 = this.createTransparentBitmap(iconLayout.frameWidth, iconLayout.frameHeight);
    let barPrebake = VariableFxColorType.isDynamicPaintColor(variableFxRendererContext.config.color)
      ? null
      : this.createTransparentBitmap(iconLayout.frameWidth, iconLayout.frameHeight);
    this.prebakeBackground(transparentBitmap, assets, layout, iconLayout);
    this.prebakeForeground(transparentBitmap2, assets, layout, iconLayout, icon);
    if (barPrebake != null) {
      this.drawBarBitmap(barPrebake, (4278190080 | paintColor.rgb) >>> 0, assets, overlays, layout, iconLayout);
    }
    return new VariableFxGenericRendererPrebake(
      {
        assets,
        backgroundPrebake: transparentBitmap,
        barPrebake,
        foregroundPrebake: transparentBitmap2,
        iconLayout,
        layout,
        overlays,
      },
      () => {
        transparentBitmap.dispose();
        transparentBitmap2.dispose();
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
    let fillClip = this.createFillClip(layout.fillWidth, layout, variableFxIconOverlayLayout);
    bitmapData.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
      variableFxBitmapComposer.clear(0);
      variableFxBitmapComposer.drawLayer(
        assets.splitterLeft,
        variableFxIconOverlayLayout.contentX + (layout.fillX | 0),
        variableFxIconOverlayLayout.contentY + (layout.fillY | 0),
        BlendMode.NORMAL,
        255,
        fillClip,
      );
      for (
        let i = ArrowProgressBarRenderer.FIRST_SPLITTER_X;
        i < (layout.fillWidth | 0);
        i += ArrowProgressBarRenderer.ARROW_WIDTH
      )
        variableFxBitmapComposer.drawLayer(
          assets.splitter,
          variableFxIconOverlayLayout.contentX + (layout.fillX | 0) + i,
          variableFxIconOverlayLayout.contentY + (layout.fillY | 0),
          BlendMode.NORMAL,
          255,
          fillClip,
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
          this.drawBarBitmap(
            this._barCache,
            this.displayedFillArgb,
            this._assets,
            this._overlays,
            this._layout,
            this._iconLayout,
          )),
        this._barCache);
  }
  drawBarBitmap(bitmapData, fillArgb, assets, overlays, layout, variableFxIconOverlayLayout) {
    let barChunkBitmap = this.createBarChunkBitmap(fillArgb, assets, overlays);
    let fillClip = this.createFillClip(layout.fillWidth, layout, variableFxIconOverlayLayout);
    bitmapData.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
      variableFxBitmapComposer.clear(0);
      for (let i = 0; i < (layout.fillWidth | 0); i += ArrowProgressBarRenderer.ARROW_WIDTH)
        variableFxBitmapComposer.drawLayer(
          barChunkBitmap,
          variableFxIconOverlayLayout.contentX + (layout.fillX | 0) + i,
          variableFxIconOverlayLayout.contentY + (layout.fillY | 0),
          BlendMode.NORMAL,
          255,
          fillClip,
        );
    } finally {
      bitmapData.unlock();
      barChunkBitmap.dispose();
    }
  }
  createBarChunkBitmap(fillArgb, assets, overlays) {
    let transparentBitmap = this.createTransparentBitmap(
      ArrowProgressBarRenderer.BAR_CHUNK_WIDTH,
      ArrowProgressBarRenderer.FILL_HEIGHT,
    );
    transparentBitmap.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(transparentBitmap);
      variableFxBitmapComposer.clear(0);
      variableFxBitmapComposer.drawTintedLayer(assets.barChunk, 0, 0, fillArgb, BlendMode.NORMAL, 255);
      if (assets.metallic != null) {
        variableFxBitmapComposer.drawLayer(assets.metallic, 0, 0, BlendMode.ADD, 255);
      }
      for (let overlay of overlays) variableFxBitmapComposer.drawLayer(overlay.layer, 0, 0, overlay.blendMode, 255);
    } finally {
      transparentBitmap.unlock();
    }
    return transparentBitmap;
  }
  createFillClip(fillWidth = -1, layout = this._layout, variableFxIconOverlayLayout = this._iconLayout) {
    return new VariableFxClipRect(
      variableFxIconOverlayLayout.contentX + (layout.fillX | 0),
      variableFxIconOverlayLayout.contentY + (layout.fillY | 0),
      fillWidth < 0 ? layout.fillWidth | 0 : fillWidth,
      layout.fillHeight,
    );
  }
  resolveAssets() {
    let isMetallic = VariableFxColorType.resolvePaintColor(
      this.context.config.color,
      this.context.config.extra,
    ).isMetallic;
    let ARROW_BAR_ASSET_NAMES = ArrowProgressBarRenderer.ARROW_BAR_ASSET_NAMES;
    return {
      background: this.getLayer(ARROW_BAR_ASSET_NAMES.background),
      barChunk: this.getLayer(ARROW_BAR_ASSET_NAMES.barChunk),
      darkening: this.getLayer(ARROW_BAR_ASSET_NAMES.darkening),
      lighting: this.getLayer(ARROW_BAR_ASSET_NAMES.lighting),
      metallic: isMetallic ? this.getLayer(ARROW_BAR_ASSET_NAMES.metallic) : null,
      splitter: this.getLayer(ARROW_BAR_ASSET_NAMES.splitter),
      splitterLeft: this.getLayer(ARROW_BAR_ASSET_NAMES.splitterLeft),
    };
  }
  resolveOverlays(assets, isMetallic) {
    return isMetallic
      ? [
          { blendMode: BlendMode.ADD, layer: assets.lighting },
          { blendMode: BlendMode.MULTIPLY, layer: assets.darkening },
          { blendMode: BlendMode.ADD, layer: assets.lighting },
          { blendMode: BlendMode.MULTIPLY, layer: assets.darkening },
        ]
      : [
          { blendMode: BlendMode.MULTIPLY, layer: assets.darkening },
          { blendMode: BlendMode.ADD, layer: assets.lighting },
        ];
  }
  getLayer(assetName) {
    let bitmapData = this.context.assetProvider?.getBitmapData(assetName);
    if (bitmapData == null) throw new Error("Missing Variable FX arrow progress bar layer '" + assetName + "'.");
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
    let arrowCount = ArrowProgressBarRenderer.resolveArrowProgressBarArrowCount(width, map);
    let fillWidth = arrowCount * ArrowProgressBarRenderer.ARROW_WIDTH;
    return {
      arrowCount,
      fillHeight: ArrowProgressBarRenderer.FILL_HEIGHT,
      fillWidth,
      fillX: ArrowProgressBarRenderer.FRAME_SIDE_WIDTH,
      fillY: ArrowProgressBarRenderer.FILL_Y,
      height: ArrowProgressBarRenderer.FRAME_HEIGHT,
      sliceLeftWidth: ArrowProgressBarRenderer.FRAME_SIDE_WIDTH,
      sliceRightWidth: ArrowProgressBarRenderer.FRAME_SIDE_WIDTH,
      width: fillWidth + ArrowProgressBarRenderer.FRAME_SIDE_WIDTH * 2,
    };
  }
  createTransparentBitmap(width, height) {
    return new BitmapData(width, height, true, 0);
  }
};
