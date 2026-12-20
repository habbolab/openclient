var StripedProgressBarRenderer = class StripedProgressBarRenderer extends BarVariableFxRendererBase {
  static {
    __name(this, "StripedProgressBarRenderer");
  }
  static STRIPED_BAR_ASSET_NAMES = {
    background: "variablefx_striped_bar_background",
    bar: "variablefx_striped_bar_fill",
    darkening: "variablefx_striped_bar_darkening",
    darkeningMetallic: "variablefx_striped_bar_darkening_metallic",
    lighting: "variablefx_striped_bar_lighting",
    lightingMetallic: "variablefx_striped_bar_lighting_metallic",
    metallic: "variablefx_striped_bar_metallic",
    stripe: "variablefx_striped_bar_stripe",
  };
  static FRAME_HEIGHT = 13;
  static FRAME_SIDE_WIDTH = 3;
  static FILL_Y = 3;
  static FILL_HEIGHT = 7;
  static OVERLAY_SLICE_WIDTH = 3;
  static LIGHTING_SLICE_LEFT_WIDTH = 9;
  static BAR_END_WIDTH = 2;
  static BAR_END_MINIMUM_FILL_WIDTH = 4;
  static STRIPE_PERIOD_PX = 10;
  static STRIPE_STEP_MS = 70;
  static STRIPE_VALUE_SCALE = 0.5;
  _assets;
  _backgroundPrebake;
  _barCache = null;
  _barCacheFillArgb = -1;
  _barEndCache = null;
  _barEndPrebake;
  _barPrebake;
  _barShapePrebake;
  _foregroundPrebake;
  _iconLayout;
  _lastRenderedStripePhase = -1;
  _layout;
  _overlays;
  _stripesOverlayCache = null;
  _stripesOverlayCachePhase = -1;
  _stripesOverlayPrebake;
  _stripesOverlayShapePrebake;
  constructor(variableFxRendererContext) {
    super(variableFxRendererContext);
    let data = VariableFxConfigRendererPrebake.getOrCreate(variableFxRendererContext.config, () =>
      this.createPrebake(variableFxRendererContext),
    ).data;
    this._assets = data.assets;
    this._backgroundPrebake = data.backgroundPrebake;
    this._barEndPrebake = data.barEndPrebake;
    this._barPrebake = data.barPrebake;
    this._barShapePrebake = data.barShapePrebake;
    this._foregroundPrebake = data.foregroundPrebake;
    this._iconLayout = data.iconLayout;
    this._layout = data.layout;
    this._overlays = data.overlays;
    this._stripesOverlayPrebake = data.stripesOverlayPrebake;
    this._stripesOverlayShapePrebake = data.stripesOverlayShapePrebake;
    if (this._barPrebake == null) {
      this._barCache = this.createTransparentBitmap(this._iconLayout.frameWidth, this._iconLayout.frameHeight);
      this._barEndCache = this.createTransparentBitmap(
        StripedProgressBarRenderer.BAR_END_WIDTH,
        this._iconLayout.frameHeight,
      );
    }
    if (this._stripesOverlayPrebake == null) {
      this._stripesOverlayCache = this.createTransparentBitmap(
        this._stripesOverlayShapePrebake.width,
        this._stripesOverlayShapePrebake.height,
      );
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
  get isContinuous() {
    return this.calculateFilledPixelWidth() > 0;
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
          let fillClip = this.createFillClip(filledPixelWidth);
          variableFxBitmapComposer.drawLayer(this.resolveBarPrebakeOrCache(), 0, 0, BlendMode.NORMAL, 255, fillClip);
          if (this.shouldDrawBarEnd(filledPixelWidth)) {
            variableFxBitmapComposer.drawLayer(
              this.resolveBarEndPrebakeOrCache(),
              this._iconLayout.contentX +
                (this._layout.fillX | 0) +
                filledPixelWidth -
                StripedProgressBarRenderer.BAR_END_WIDTH,
              0,
              BlendMode.NORMAL,
              255,
              this.createFillClip(this._layout.fillWidth),
            );
          }
          variableFxBitmapComposer.drawLayer(
            this.resolveStripesOverlayPrebakeOrCache(),
            this.resolveStripeLayerX(time),
            0,
            BlendMode.MULTIPLY,
            255,
            fillClip,
          );
        }
        if (this._foregroundPrebake != null) {
          variableFxBitmapComposer.drawLayer(this._foregroundPrebake, 0, 0, BlendMode.NORMAL, 255);
        }
      } finally {
        bitmapData.unlock();
      }
    }
  }
  hasRendererSpecificRenderChange(time) {
    return this.calculateFilledPixelWidth() > 0 && this.resolveStripePhase(time) !== this._lastRenderedStripePhase;
  }
  didRenderFrame(time) {
    this._lastRenderedStripePhase = this.resolveStripePhase(time);
  }
  dispose() {
    super.dispose();
    this._barCache?.dispose();
    this._barCache = null;
    this._barEndCache?.dispose();
    this._barEndCache = null;
    this._stripesOverlayCache?.dispose();
    this._stripesOverlayCache = null;
  }
  static resolveStripedProgressBarFrameWidth(width) {
    switch (width) {
      case VariableFxWidth.EXTRA_SMALL:
        return 29;
      case VariableFxWidth.SMALL:
        return 37;
      case VariableFxWidth.LARGE:
        return 69;
      case VariableFxWidth.EXTRA_LARGE:
        return 85;
      default:
        return 53;
    }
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
    let overlays = this.resolveOverlays(assets);
    let isDynamic = VariableFxColorType.isDynamicPaintColor(variableFxRendererContext.config.color);
    let transparentBitmap = this.createTransparentBitmap(iconLayout.frameWidth, iconLayout.frameHeight);
    let barShapeBitmap = this.createTransparentBitmap(iconLayout.frameWidth, iconLayout.frameHeight);
    let foregroundPrebake = iconLayout.hasIcon
      ? this.createTransparentBitmap(iconLayout.frameWidth, iconLayout.frameHeight)
      : null;
    let stripesOverlayShapeBitmap = this.createTransparentBitmap(
      iconLayout.frameWidth + StripedProgressBarRenderer.STRIPE_PERIOD_PX + assets.stripe.width,
      iconLayout.frameHeight,
    );
    let barPrebake = isDynamic ? null : this.createTransparentBitmap(iconLayout.frameWidth, iconLayout.frameHeight);
    let barEndPrebake = isDynamic
      ? null
      : this.createTransparentBitmap(StripedProgressBarRenderer.BAR_END_WIDTH, iconLayout.frameHeight);
    let stripesOverlayPrebake = isDynamic
      ? null
      : this.createTransparentBitmap(stripesOverlayShapeBitmap.width, stripesOverlayShapeBitmap.height);
    this.prebakeBackground(transparentBitmap, assets, layout, iconLayout);
    this.prebakeBarShape(barShapeBitmap, assets, layout, iconLayout);
    this.prebakeForeground(foregroundPrebake, icon, iconLayout);
    this.prebakeStripesOverlayShape(stripesOverlayShapeBitmap, assets, layout, iconLayout);
    if (barPrebake != null && barEndPrebake != null && stripesOverlayPrebake != null) {
      this.drawBarBitmap(
        barPrebake,
        barEndPrebake,
        (4278190080 | paintColor.rgb) >>> 0,
        barShapeBitmap,
        assets,
        overlays,
        layout,
        iconLayout,
      );
      this.drawStripesOverlayBitmap(
        stripesOverlayPrebake,
        (4278190080 | this.resolveStripeRgb(paintColor.rgb)) >>> 0,
        stripesOverlayShapeBitmap,
      );
    }
    return new VariableFxGenericRendererPrebake(
      {
        assets,
        backgroundPrebake: transparentBitmap,
        barEndPrebake,
        barPrebake,
        barShapePrebake: barShapeBitmap,
        foregroundPrebake,
        iconLayout,
        layout,
        overlays,
        stripesOverlayPrebake,
        stripesOverlayShapePrebake: stripesOverlayShapeBitmap,
      },
      () => {
        transparentBitmap.dispose();
        barShapeBitmap.dispose();
        stripesOverlayShapeBitmap.dispose();
        barPrebake?.dispose();
        barEndPrebake?.dispose();
        foregroundPrebake?.dispose();
        stripesOverlayPrebake?.dispose();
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
  prebakeBarShape(bitmapData, assets, layout, variableFxIconOverlayLayout) {
    bitmapData.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
      variableFxBitmapComposer.clear(0);
      variableFxBitmapComposer.drawThreeSlice(
        assets.bar,
        layout.sliceLeftWidth,
        layout.sliceRightWidth,
        layout.fillWidth,
        variableFxIconOverlayLayout.contentX + (layout.fillX | 0),
        variableFxIconOverlayLayout.contentY + (layout.fillY | 0),
        BlendMode.NORMAL,
        255,
      );
    } finally {
      bitmapData.unlock();
    }
  }
  prebakeForeground(bitmapData, variableFxConfiguredIcon, variableFxIconOverlayLayout) {
    if (!(bitmapData == null || variableFxConfiguredIcon == null)) {
      bitmapData.lock();
      try {
        let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
        variableFxBitmapComposer.clear(0);
        variableFxBitmapComposer.drawLayer(
          variableFxConfiguredIcon.bitmapData,
          variableFxIconOverlayLayout.iconX,
          variableFxIconOverlayLayout.iconY,
          BlendMode.NORMAL,
          255,
        );
      } finally {
        bitmapData.unlock();
      }
    }
  }
  prebakeStripesOverlayShape(bitmapData, assets, layout, variableFxIconOverlayLayout) {
    bitmapData.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
      variableFxBitmapComposer.clear(0);
      for (
        let i = 0;
        i <= (layout.fillWidth | 0) + StripedProgressBarRenderer.STRIPE_PERIOD_PX;
        i += StripedProgressBarRenderer.STRIPE_PERIOD_PX
      )
        variableFxBitmapComposer.drawLayer(
          assets.stripe,
          variableFxIconOverlayLayout.contentX + (layout.fillX | 0) + i,
          variableFxIconOverlayLayout.contentY + (layout.fillY | 0),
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
  resolveStripesOverlayPrebakeOrCache() {
    if (this._stripesOverlayPrebake != null) return this._stripesOverlayPrebake;
    let stripeArgb = (4278190080 | this.resolveStripeRgb(this.displayedFillArgb & 16777215)) >>> 0;
    if (this._stripesOverlayCachePhase !== (stripeArgb | 0)) {
      this._stripesOverlayCachePhase = stripeArgb | 0;
      this.drawStripesOverlayBitmap(this._stripesOverlayCache, stripeArgb, this._stripesOverlayShapePrebake);
    }
    return this._stripesOverlayCache;
  }
  resolveDynamicBarCaches() {
    let displayedFillArgb = this.displayedFillArgb;
    if (this._barCacheFillArgb !== (displayedFillArgb | 0)) {
      this._barCacheFillArgb = displayedFillArgb | 0;
      this.drawBarBitmap(
        this._barCache,
        this._barEndCache,
        displayedFillArgb,
        this._barShapePrebake,
        this._assets,
        this._overlays,
        this._layout,
        this._iconLayout,
      );
    }
  }
  drawBarBitmap(barBitmap, barEndBitmap, fillArgb, barShape, assets, overlays, layout, variableFxIconOverlayLayout) {
    barBitmap.lock();
    barEndBitmap.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(barBitmap);
      variableFxBitmapComposer.clear(0);
      variableFxBitmapComposer.drawTintedLayer(barShape, 0, 0, fillArgb, BlendMode.NORMAL, 255);
      if (assets.metallic != null) {
        this.drawFullFillLayer(
          variableFxBitmapComposer,
          assets.metallic,
          BlendMode.ADD,
          layout,
          variableFxIconOverlayLayout,
          StripedProgressBarRenderer.LIGHTING_SLICE_LEFT_WIDTH,
          StripedProgressBarRenderer.OVERLAY_SLICE_WIDTH,
        );
      }
      for (let overlay of overlays)
        this.drawFullFillLayer(
          variableFxBitmapComposer,
          overlay.layer,
          overlay.blendMode,
          layout,
          variableFxIconOverlayLayout,
          overlay.sliceLeftWidth,
          overlay.sliceRightWidth,
        );
      this.drawBarEndBitmap(barEndBitmap, barBitmap, layout, variableFxIconOverlayLayout);
    } finally {
      barEndBitmap.unlock();
      barBitmap.unlock();
    }
  }
  drawStripesOverlayBitmap(bitmap, stripeArgb, shapePrebake) {
    bitmap.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmap);
      variableFxBitmapComposer.clear(0);
      variableFxBitmapComposer.drawTintedLayer(shapePrebake, 0, 0, stripeArgb, BlendMode.NORMAL, 255);
    } finally {
      bitmap.unlock();
    }
  }
  drawBarEndBitmap(barEndBitmap, barBitmap, layout, variableFxIconOverlayLayout) {
    let variableFxBitmapComposer = new VariableFxBitmapComposer(barEndBitmap);
    variableFxBitmapComposer.clear(0);
    variableFxBitmapComposer.drawLayer(
      barBitmap,
      -(
        variableFxIconOverlayLayout.contentX +
        (layout.fillX | 0) +
        (layout.fillWidth | 0) -
        StripedProgressBarRenderer.BAR_END_WIDTH
      ),
      0,
      BlendMode.NORMAL,
      255,
    );
  }
  drawFullFillLayer(
    variableFxBitmapComposer,
    bitmapData,
    blendMode,
    layout,
    variableFxIconOverlayLayout,
    sliceLeftWidth,
    sliceRightWidth,
  ) {
    variableFxBitmapComposer.drawRepeatedThreeSlice(
      bitmapData,
      sliceLeftWidth,
      sliceRightWidth,
      layout.fillWidth,
      variableFxIconOverlayLayout.contentX + (layout.fillX | 0),
      variableFxIconOverlayLayout.contentY + (layout.fillY | 0),
      blendMode,
      255,
    );
  }
  createFillClip(fillWidth, layout = this._layout, variableFxIconOverlayLayout = this._iconLayout) {
    return new VariableFxClipRect(
      variableFxIconOverlayLayout.contentX + (layout.fillX | 0),
      variableFxIconOverlayLayout.contentY + (layout.fillY | 0),
      fillWidth,
      layout.fillHeight,
    );
  }
  shouldDrawBarEnd(filledPixelWidth) {
    return filledPixelWidth >= StripedProgressBarRenderer.BAR_END_MINIMUM_FILL_WIDTH;
  }
  resolveStripeLayerX(time) {
    return this.resolveStripePhase(time) - StripedProgressBarRenderer.STRIPE_PERIOD_PX;
  }
  resolveStripePhase(time) {
    return time <= 0
      ? 0
      : ((time / StripedProgressBarRenderer.STRIPE_STEP_MS) | 0) % StripedProgressBarRenderer.STRIPE_PERIOD_PX;
  }
  resolveStripeRgb(rgb) {
    return VariableFxColorUtils.scaleRgbValueInHsv(rgb, StripedProgressBarRenderer.STRIPE_VALUE_SCALE);
  }
  resolveAssets() {
    let isMetallic = VariableFxColorType.resolvePaintColor(
      this.context.config.color,
      this.context.config.extra,
    ).isMetallic;
    let STRIPED_BAR_ASSET_NAMES = StripedProgressBarRenderer.STRIPED_BAR_ASSET_NAMES;
    return {
      background: this.getLayer(STRIPED_BAR_ASSET_NAMES.background),
      bar: this.getLayer(STRIPED_BAR_ASSET_NAMES.bar),
      darkening: this.getLayer(
        isMetallic ? STRIPED_BAR_ASSET_NAMES.darkeningMetallic : STRIPED_BAR_ASSET_NAMES.darkening,
      ),
      lighting: this.getLayer(isMetallic ? STRIPED_BAR_ASSET_NAMES.lightingMetallic : STRIPED_BAR_ASSET_NAMES.lighting),
      metallic: isMetallic ? this.getLayer(STRIPED_BAR_ASSET_NAMES.metallic) : null,
      stripe: this.getLayer(STRIPED_BAR_ASSET_NAMES.stripe),
    };
  }
  resolveOverlays(assets) {
    return [
      {
        blendMode: BlendMode.MULTIPLY,
        layer: assets.darkening,
        sliceLeftWidth: StripedProgressBarRenderer.OVERLAY_SLICE_WIDTH,
        sliceRightWidth: StripedProgressBarRenderer.OVERLAY_SLICE_WIDTH,
      },
      {
        blendMode: BlendMode.ADD,
        layer: assets.lighting,
        sliceLeftWidth: StripedProgressBarRenderer.LIGHTING_SLICE_LEFT_WIDTH,
        sliceRightWidth: StripedProgressBarRenderer.OVERLAY_SLICE_WIDTH,
      },
    ];
  }
  getLayer(assetName) {
    let bitmapData = this.context.assetProvider?.getBitmapData(assetName);
    if (bitmapData == null) throw new Error("Missing Variable FX striped progress bar layer '" + assetName + "'.");
    return bitmapData;
  }
  resolveLayout(width) {
    let frameWidth = StripedProgressBarRenderer.resolveStripedProgressBarFrameWidth(width);
    return {
      fillHeight: StripedProgressBarRenderer.FILL_HEIGHT,
      fillWidth: Math.max(0, frameWidth - StripedProgressBarRenderer.FRAME_SIDE_WIDTH * 2),
      fillX: StripedProgressBarRenderer.FRAME_SIDE_WIDTH,
      fillY: StripedProgressBarRenderer.FILL_Y,
      height: StripedProgressBarRenderer.FRAME_HEIGHT,
      sliceLeftWidth: StripedProgressBarRenderer.FRAME_SIDE_WIDTH,
      sliceRightWidth: StripedProgressBarRenderer.FRAME_SIDE_WIDTH,
      width: frameWidth,
    };
  }
  resolveIconOverlayLayout(layout, variableFxConfiguredIcon) {
    return VariableFxConfiguredIcon.resolveBarIconOverlayLayout(
      layout.width,
      layout.height,
      variableFxConfiguredIcon,
      VariableFxConfiguredIcon.resolveAlignment(this.context),
    );
  }
  createTransparentBitmap(width, height) {
    return new BitmapData(width, height, true, 0);
  }
};
