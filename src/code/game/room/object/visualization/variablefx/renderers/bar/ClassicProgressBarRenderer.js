var ClassicProgressBarRenderer = class ClassicProgressBarRenderer extends BarVariableFxRendererBase {
  static {
    __name(this, "ClassicProgressBarRenderer");
  }
  static CLASSIC_BAR_ASSET_NAMES = {
    background: "variablefx_classic_bar_background",
    bar: "variablefx_classic_bar_fill",
    darkening: "variablefx_classic_bar_darkening",
    lighting: "variablefx_classic_bar_lighting",
    metallic: "variablefx_classic_bar_metallic",
  };
  static CLASSIC_BAR_LAYOUT_METRICS = { fillX: 1, fillY: 1, sliceLeftWidth: 2, sliceRightWidth: 2 };
  static CLASSIC_BAR_OVERLAY_SLICE = { leftWidth: 3, rightWidth: 3 };
  _assets;
  _backgroundPrebake;
  _barCache = null;
  _barCacheFillArgb = -1;
  _barEndCache = null;
  _barEndPrebake;
  _barPrebake;
  _icon;
  _iconLayout;
  _layout;
  constructor(variableFxRendererContext) {
    super(variableFxRendererContext);
    let data = VariableFxConfigRendererPrebake.getOrCreate(variableFxRendererContext.config, () =>
      this.createPrebake(variableFxRendererContext),
    ).data;
    this._assets = data.assets;
    this._backgroundPrebake = data.backgroundPrebake;
    this._barEndPrebake = data.barEndPrebake;
    this._barPrebake = data.barPrebake;
    this._icon = data.icon;
    this._iconLayout = data.iconLayout;
    this._layout = data.layout;
    if (this._barPrebake == null) {
      this._barCache = this.createTransparentBitmap(this._iconLayout.frameWidth, this._iconLayout.frameHeight);
      this._barEndCache = this.createTransparentBitmap(this.barEndWidthPx, this._layout.height);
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
  get assetNames() {
    return ClassicProgressBarRenderer.CLASSIC_BAR_ASSET_NAMES;
  }
  get baseLayoutMetrics() {
    return ClassicProgressBarRenderer.CLASSIC_BAR_LAYOUT_METRICS;
  }
  get iconContentYOffsetPx() {
    return VariableFxConfiguredIcon.BAR_ICON_CONTENT_Y_OFFSET_PX;
  }
  get layerDescription() {
    return "classic progress bar";
  }
  get overlaySlice() {
    return ClassicProgressBarRenderer.CLASSIC_BAR_OVERLAY_SLICE;
  }
  get barEndWidthPx() {
    return 2;
  }
  get barEndMinimumFillWidthPx() {
    return 4;
  }
  get barBodyIncludesEndWidth() {
    return true;
  }
  get barEndSourceRightPaddingPx() {
    return 1;
  }
  get barEndBaseSourceRightPaddingPx() {
    return this.barEndSourceRightPaddingPx;
  }
  get usesSeparateBarEndOverlaySource() {
    return false;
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
            this.resolveBarBodyClip(filledPixelWidth),
          );
          if (this.shouldDrawBarEnd(filledPixelWidth)) {
            variableFxBitmapComposer.drawLayer(
              this.resolveBarEndPrebakeOrCache(),
              this._iconLayout.contentX + (this._layout.fillX | 0) + filledPixelWidth - this.barEndWidthPx,
              this._iconLayout.contentY,
              BlendMode.NORMAL,
              255,
              this.resolveBarEndClip(filledPixelWidth),
            );
          }
        }
        this.drawIconOverlay(variableFxBitmapComposer, this._layout, this._iconLayout, this._icon);
      } finally {
        bitmapData.unlock();
      }
    }
  }
  dispose() {
    super.dispose();
    this._barCache?.dispose();
    this._barCache = null;
    this._barEndCache?.dispose();
    this._barEndCache = null;
  }
  drawIconOverlay(variableFxBitmapComposer, layout, variableFxIconOverlayLayout, variableFxConfiguredIcon) {
    if (variableFxConfiguredIcon != null) {
      variableFxBitmapComposer.drawLayer(
        variableFxConfiguredIcon.bitmapData,
        variableFxIconOverlayLayout.iconX,
        variableFxIconOverlayLayout.iconY,
        BlendMode.NORMAL,
        255,
      );
    }
  }
  resolveFrameWidth(width) {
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
  resolveMetallicOverlays(layer, lightingLayer) {
    return [
      { blendMode: BlendMode.ADD, layer: lightingLayer },
      { blendMode: BlendMode.MULTIPLY, layer },
      { blendMode: BlendMode.ADD, layer: lightingLayer },
      { blendMode: BlendMode.MULTIPLY, layer },
    ];
  }
  resolveNormalOverlays(layer, lightingLayer) {
    return [
      { blendMode: BlendMode.MULTIPLY, layer },
      { blendMode: BlendMode.ADD, layer: lightingLayer },
    ];
  }
  createPrebake(variableFxRendererContext) {
    let layout = this.resolveLayout(variableFxRendererContext.config.width);
    let assets = this.resolveAssets();
    let icon = VariableFxConfiguredIcon.resolve(variableFxRendererContext);
    let iconLayout = this.resolveIconOverlayLayout(layout, icon);
    let paintColor = VariableFxColorType.resolvePaintColor(
      variableFxRendererContext.config.color,
      variableFxRendererContext.config.extra,
    );
    let isDynamic = VariableFxColorType.isDynamicPaintColor(variableFxRendererContext.config.color);
    let transparentBitmap = this.createTransparentBitmap(iconLayout.frameWidth, iconLayout.frameHeight);
    let barPrebake = isDynamic ? null : this.createTransparentBitmap(iconLayout.frameWidth, iconLayout.frameHeight);
    let barEndPrebake = isDynamic ? null : this.createTransparentBitmap(this.barEndWidthPx, layout.height);
    this.prebakeBackground(transparentBitmap, assets, layout, iconLayout);
    if (barPrebake != null && barEndPrebake != null) {
      this.drawBarBitmap(barPrebake, barEndPrebake, (4278190080 | paintColor.rgb) >>> 0, assets, layout, iconLayout);
    }
    return new VariableFxGenericRendererPrebake(
      { assets, backgroundPrebake: transparentBitmap, barEndPrebake, barPrebake, icon, iconLayout, layout },
      () => {
        transparentBitmap.dispose();
        barPrebake?.dispose();
        barEndPrebake?.dispose();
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
  resolveBarPrebakeOrCache() {
    return this._barPrebake != null ? this._barPrebake : (this.resolveDynamicBarCaches(), this._barCache);
  }
  resolveBarEndPrebakeOrCache() {
    return this._barEndPrebake != null ? this._barEndPrebake : (this.resolveDynamicBarCaches(), this._barEndCache);
  }
  resolveDynamicBarCaches() {
    let displayedFillArgb = this.displayedFillArgb;
    if (this._barCacheFillArgb !== (displayedFillArgb | 0)) {
      this._barCacheFillArgb = displayedFillArgb | 0;
      this.drawBarBitmap(
        this._barCache,
        this._barEndCache,
        displayedFillArgb,
        this._assets,
        this._layout,
        this._iconLayout,
      );
    }
  }
  drawBarBitmap(barBitmap, barEndBitmap, fillArgb, assets, layout, variableFxIconOverlayLayout) {
    barBitmap.lock();
    barEndBitmap.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(barBitmap);
      let contentX = variableFxIconOverlayLayout.contentX;
      let contentY = variableFxIconOverlayLayout.contentY;
      variableFxBitmapComposer.clear(0);
      variableFxBitmapComposer.drawThreeSlice(
        assets.bar,
        layout.sliceLeftWidth,
        layout.sliceRightWidth,
        layout.fillWidth,
        contentX + (layout.fillX | 0),
        contentY + (layout.fillY | 0),
        BlendMode.NORMAL,
        255,
        this.resolveFullFillClip(layout, variableFxIconOverlayLayout),
        fillArgb,
      );
      if (assets.metallic != null) {
        this.drawOverlayLayer(
          variableFxBitmapComposer,
          assets.metallic,
          BlendMode.ADD,
          layout.fillWidth,
          contentX,
          contentY,
          layout,
        );
      }
      for (let overlay of assets.overlays)
        this.drawOverlayLayer(
          variableFxBitmapComposer,
          overlay.layer,
          overlay.blendMode,
          layout.fillWidth,
          contentX,
          contentY,
          layout,
        );
      this.drawBarEndBitmap(barEndBitmap, barBitmap, assets, layout, variableFxIconOverlayLayout);
    } finally {
      barEndBitmap.unlock();
      barBitmap.unlock();
    }
  }
  drawBarEndBitmap(barEndBitmap, barBitmap, assets, layout, variableFxIconOverlayLayout) {
    let variableFxBitmapComposer = new VariableFxBitmapComposer(barEndBitmap);
    let sourceX =
      variableFxIconOverlayLayout.contentX + (layout.width | 0) - this.barEndSourceRightPaddingPx - this.barEndWidthPx;
    let contentY = variableFxIconOverlayLayout.contentY;
    variableFxBitmapComposer.clear(0);
    if (this.usesSeparateBarEndOverlaySource) {
      sourceX =
        variableFxIconOverlayLayout.contentX +
        (layout.width | 0) -
        this.barEndBaseSourceRightPaddingPx -
        this.barEndWidthPx;
      variableFxBitmapComposer.drawLayer(barBitmap, -sourceX, -contentY, BlendMode.NORMAL, 255);
      if (assets.metallic != null) {
        this.drawOverlayEndLayer(variableFxBitmapComposer, assets.metallic, BlendMode.ADD, layout);
      }
      for (let overlay of assets.overlays)
        this.drawOverlayEndLayer(variableFxBitmapComposer, overlay.layer, overlay.blendMode, layout);
      return;
    }
    variableFxBitmapComposer.drawLayer(barBitmap, -sourceX, -contentY, BlendMode.NORMAL, 255);
  }
  drawOverlayEndLayer(variableFxBitmapComposer, bitmapData, blendMode, layout) {
    let sourceX = (layout.fillWidth | 0) - this.barEndSourceRightPaddingPx - this.barEndWidthPx;
    variableFxBitmapComposer.drawThreeSlice(
      bitmapData,
      this.overlaySlice.leftWidth,
      this.overlaySlice.rightWidth,
      layout.fillWidth,
      -sourceX,
      layout.fillY,
      blendMode,
      255,
    );
  }
  drawOverlayLayer(
    variableFxBitmapComposer,
    bitmapData,
    blendMode,
    fillWidth,
    contentX,
    contentY,
    layout,
    variableFxClipRect = null,
  ) {
    if (!(fillWidth <= 0)) {
      variableFxBitmapComposer.drawThreeSlice(
        bitmapData,
        this.overlaySlice.leftWidth,
        this.overlaySlice.rightWidth,
        Math.min(layout.fillWidth | 0, fillWidth),
        contentX + (layout.fillX | 0),
        contentY + (layout.fillY | 0),
        blendMode,
        255,
        variableFxClipRect,
      );
    }
  }
  resolveBarBodyClip(filledPixelWidth) {
    return new VariableFxClipRect(
      this._iconLayout.contentX + (this._layout.fillX | 0),
      this._iconLayout.contentY + (this._layout.fillY | 0),
      this.barBodyIncludesEndWidth ? filledPixelWidth : Math.max(0, filledPixelWidth - this.barEndWidthPx),
      this._layout.fillHeight,
    );
  }
  shouldDrawBarEnd(filledPixelWidth) {
    return filledPixelWidth >= this.barEndMinimumFillWidthPx;
  }
  resolveBarEndClip(filledPixelWidth) {
    return this.resolveFullFillClip(this._layout, this._iconLayout);
  }
  resolveFullFillClip(layout, variableFxIconOverlayLayout) {
    return new VariableFxClipRect(
      variableFxIconOverlayLayout.contentX + (layout.fillX | 0),
      variableFxIconOverlayLayout.contentY + (layout.fillY | 0),
      layout.fillWidth,
      layout.fillHeight,
    );
  }
  createTransparentBitmap(width, height) {
    return new BitmapData(width, height, true, 0);
  }
  resolveAssets() {
    let paintColor = VariableFxColorType.resolvePaintColor(this.context.config.color, this.context.config.extra);
    let assetNames = this.assetNames;
    let layer = this.getLayer(assetNames.darkening);
    let lightingLayer = this.getLayer(assetNames.lighting);
    return {
      background: this.getLayer(assetNames.background),
      bar: this.getLayer(assetNames.bar),
      metallic: paintColor.isMetallic && assetNames.metallic != null ? this.getLayer(assetNames.metallic) : null,
      overlays: paintColor.isMetallic
        ? this.resolveMetallicOverlays(layer, lightingLayer)
        : this.resolveNormalOverlays(layer, lightingLayer),
    };
  }
  getLayer(assetName) {
    let bitmapData = this.context.assetProvider?.getBitmapData(assetName);
    if (bitmapData == null)
      throw new Error("Missing Variable FX " + this.layerDescription + " layer '" + assetName + "'.");
    return bitmapData;
  }
  resolveLayout(width) {
    let bitmapData = this.context.assetProvider?.getBitmapData(this.assetNames.background);
    let baseLayoutMetrics = this.baseLayoutMetrics;
    let frameWidth = this.resolveFrameWidth(width);
    if (bitmapData == null)
      throw new Error("Missing Variable FX " + this.layerDescription + " background layer for layout resolution.");
    return {
      fillHeight: Math.max(1, bitmapData.height - (baseLayoutMetrics.fillY | 0) * 2),
      fillWidth: Math.max(0, frameWidth - (baseLayoutMetrics.fillX | 0) * 2),
      fillX: baseLayoutMetrics.fillX | 0,
      fillY: baseLayoutMetrics.fillY | 0,
      height: bitmapData.height,
      sliceLeftWidth: baseLayoutMetrics.sliceLeftWidth | 0,
      sliceRightWidth: baseLayoutMetrics.sliceRightWidth | 0,
      width: frameWidth,
    };
  }
  resolveIconOverlayLayout(layout, variableFxConfiguredIcon) {
    return VariableFxConfiguredIcon.resolveBarIconOverlayLayout(
      layout.width,
      layout.height,
      variableFxConfiguredIcon,
      VariableFxConfiguredIcon.resolveAlignment(this.context),
      this.iconContentYOffsetPx,
    );
  }
};
