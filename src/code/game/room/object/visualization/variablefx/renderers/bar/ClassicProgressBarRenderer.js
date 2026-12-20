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
  createFrameBitmap(e, t) {
    return this.createTransparentBitmap(e, t);
  }
  renderFrame(e) {
    let bitmapData = this.mutableFrame.bitmapData;
    if (bitmapData != null) {
      bitmapData.lock();
      try {
        let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
        let a = this.calculateFilledPixelWidth();
        variableFxBitmapComposer.drawLayer(this._backgroundPrebake, 0, 0, BlendMode.NORMAL, 255);
        if (a > 0) {
          variableFxBitmapComposer.drawLayer(
            this.resolveBarPrebakeOrCache(),
            0,
            0,
            BlendMode.NORMAL,
            255,
            this.resolveBarBodyClip(a),
          );
          if (this.shouldDrawBarEnd(a)) {
            variableFxBitmapComposer.drawLayer(
              this.resolveBarEndPrebakeOrCache(),
              this._iconLayout.contentX + (this._layout.fillX | 0) + a - this.barEndWidthPx,
              this._iconLayout.contentY,
              BlendMode.NORMAL,
              255,
              this.resolveBarEndClip(a),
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
  drawIconOverlay(variableFxBitmapComposer, t, variableFxIconOverlayLayout, variableFxConfiguredIcon) {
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
  resolveFrameWidth(e) {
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
  resolveMetallicOverlays(layer, layer2) {
    return [
      { blendMode: BlendMode.ADD, layer: layer2 },
      { blendMode: BlendMode.MULTIPLY, layer },
      { blendMode: BlendMode.ADD, layer: layer2 },
      { blendMode: BlendMode.MULTIPLY, layer },
    ];
  }
  resolveNormalOverlays(layer, layer2) {
    return [
      { blendMode: BlendMode.MULTIPLY, layer },
      { blendMode: BlendMode.ADD, layer: layer2 },
    ];
  }
  createPrebake(variableFxRendererContext) {
    let t = this.resolveLayout(variableFxRendererContext.config.width);
    let r = this.resolveAssets();
    let a = VariableFxConfiguredIcon.resolve(variableFxRendererContext);
    let s = this.resolveIconOverlayLayout(t, a);
    let o = VariableFxColorType.resolvePaintColor(
      variableFxRendererContext.config.color,
      variableFxRendererContext.config.extra,
    );
    let d = VariableFxColorType.isDynamicPaintColor(variableFxRendererContext.config.color);
    let transparentBitmap = this.createTransparentBitmap(s.frameWidth, s.frameHeight);
    let f = d ? null : this.createTransparentBitmap(s.frameWidth, s.frameHeight);
    let l = d ? null : this.createTransparentBitmap(this.barEndWidthPx, t.height);
    this.prebakeBackground(transparentBitmap, r, t, s);
    if (f != null && l != null) {
      this.drawBarBitmap(f, l, (4278190080 | o.rgb) >>> 0, r, t, s);
    }
    return new VariableFxGenericRendererPrebake(
      {
        assets: r,
        backgroundPrebake: transparentBitmap,
        barEndPrebake: l,
        barPrebake: f,
        icon: a,
        iconLayout: s,
        layout: t,
      },
      () => {
        transparentBitmap.dispose();
        f?.dispose();
        l?.dispose();
      },
    );
  }
  prebakeBackground(bitmapData, t, r, variableFxIconOverlayLayout) {
    bitmapData.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
      variableFxBitmapComposer.clear(0);
      variableFxBitmapComposer.drawThreeSlice(
        t.background,
        VariableFxBarSliceUtils.resolveBackgroundSliceLeftWidth(r),
        VariableFxBarSliceUtils.resolveBackgroundSliceRightWidth(r),
        r.width,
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
  drawBarBitmap(e, t, r, a, s, variableFxIconOverlayLayout) {
    e.lock();
    t.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(e);
      let contentX = variableFxIconOverlayLayout.contentX;
      let contentY = variableFxIconOverlayLayout.contentY;
      variableFxBitmapComposer.clear(0);
      variableFxBitmapComposer.drawThreeSlice(
        a.bar,
        s.sliceLeftWidth,
        s.sliceRightWidth,
        s.fillWidth,
        contentX + (s.fillX | 0),
        contentY + (s.fillY | 0),
        BlendMode.NORMAL,
        255,
        this.resolveFullFillClip(s, variableFxIconOverlayLayout),
        r,
      );
      if (a.metallic != null) {
        this.drawOverlayLayer(variableFxBitmapComposer, a.metallic, BlendMode.ADD, s.fillWidth, contentX, contentY, s);
      }
      for (let l of a.overlays)
        this.drawOverlayLayer(variableFxBitmapComposer, l.layer, l.blendMode, s.fillWidth, contentX, contentY, s);
      this.drawBarEndBitmap(t, e, a, s, variableFxIconOverlayLayout);
    } finally {
      t.unlock();
      e.unlock();
    }
  }
  drawBarEndBitmap(e, t, r, a, variableFxIconOverlayLayout) {
    let variableFxBitmapComposer = new VariableFxBitmapComposer(e);
    let d = variableFxIconOverlayLayout.contentX + (a.width | 0) - this.barEndSourceRightPaddingPx - this.barEndWidthPx;
    let contentY = variableFxIconOverlayLayout.contentY;
    variableFxBitmapComposer.clear(0);
    if (this.usesSeparateBarEndOverlaySource) {
      d =
        variableFxIconOverlayLayout.contentX + (a.width | 0) - this.barEndBaseSourceRightPaddingPx - this.barEndWidthPx;
      variableFxBitmapComposer.drawLayer(t, -d, -contentY, BlendMode.NORMAL, 255);
      if (r.metallic != null) {
        this.drawOverlayEndLayer(variableFxBitmapComposer, r.metallic, BlendMode.ADD, a);
      }
      for (let f of r.overlays) this.drawOverlayEndLayer(variableFxBitmapComposer, f.layer, f.blendMode, a);
      return;
    }
    variableFxBitmapComposer.drawLayer(t, -d, -contentY, BlendMode.NORMAL, 255);
  }
  drawOverlayEndLayer(variableFxBitmapComposer, bitmapData, r, a) {
    let s = (a.fillWidth | 0) - this.barEndSourceRightPaddingPx - this.barEndWidthPx;
    variableFxBitmapComposer.drawThreeSlice(
      bitmapData,
      this.overlaySlice.leftWidth,
      this.overlaySlice.rightWidth,
      a.fillWidth,
      -s,
      a.fillY,
      r,
      255,
    );
  }
  drawOverlayLayer(variableFxBitmapComposer, bitmapData, r, a, s, o, d, variableFxClipRect = null) {
    if (!(a <= 0)) {
      variableFxBitmapComposer.drawThreeSlice(
        bitmapData,
        this.overlaySlice.leftWidth,
        this.overlaySlice.rightWidth,
        Math.min(d.fillWidth | 0, a),
        s + (d.fillX | 0),
        o + (d.fillY | 0),
        r,
        255,
        variableFxClipRect,
      );
    }
  }
  resolveBarBodyClip(e) {
    return new VariableFxClipRect(
      this._iconLayout.contentX + (this._layout.fillX | 0),
      this._iconLayout.contentY + (this._layout.fillY | 0),
      this.barBodyIncludesEndWidth ? e : Math.max(0, e - this.barEndWidthPx),
      this._layout.fillHeight,
    );
  }
  shouldDrawBarEnd(e) {
    return e >= this.barEndMinimumFillWidthPx;
  }
  resolveBarEndClip(e) {
    return this.resolveFullFillClip(this._layout, this._iconLayout);
  }
  resolveFullFillClip(e, variableFxIconOverlayLayout) {
    return new VariableFxClipRect(
      variableFxIconOverlayLayout.contentX + (e.fillX | 0),
      variableFxIconOverlayLayout.contentY + (e.fillY | 0),
      e.fillWidth,
      e.fillHeight,
    );
  }
  createTransparentBitmap(e, t) {
    return new BitmapData(e, t, true, 0);
  }
  resolveAssets() {
    let e = VariableFxColorType.resolvePaintColor(this.context.config.color, this.context.config.extra);
    let assetNames = this.assetNames;
    let layer = this.getLayer(assetNames.darkening);
    let layer2 = this.getLayer(assetNames.lighting);
    return {
      background: this.getLayer(assetNames.background),
      bar: this.getLayer(assetNames.bar),
      metallic: e.isMetallic && assetNames.metallic != null ? this.getLayer(assetNames.metallic) : null,
      overlays: e.isMetallic ? this.resolveMetallicOverlays(layer, layer2) : this.resolveNormalOverlays(layer, layer2),
    };
  }
  getLayer(e) {
    let bitmapData = this.context.assetProvider?.getBitmapData(e);
    if (bitmapData == null) throw new Error("Missing Variable FX " + this.layerDescription + " layer '" + e + "'.");
    return bitmapData;
  }
  resolveLayout(e) {
    let bitmapData = this.context.assetProvider?.getBitmapData(this.assetNames.background);
    let baseLayoutMetrics = this.baseLayoutMetrics;
    let a = this.resolveFrameWidth(e);
    if (bitmapData == null)
      throw new Error("Missing Variable FX " + this.layerDescription + " background layer for layout resolution.");
    return {
      fillHeight: Math.max(1, bitmapData.height - (baseLayoutMetrics.fillY | 0) * 2),
      fillWidth: Math.max(0, a - (baseLayoutMetrics.fillX | 0) * 2),
      fillX: baseLayoutMetrics.fillX | 0,
      fillY: baseLayoutMetrics.fillY | 0,
      height: bitmapData.height,
      sliceLeftWidth: baseLayoutMetrics.sliceLeftWidth | 0,
      sliceRightWidth: baseLayoutMetrics.sliceRightWidth | 0,
      width: a,
    };
  }
  resolveIconOverlayLayout(e, variableFxConfiguredIcon) {
    return VariableFxConfiguredIcon.resolveBarIconOverlayLayout(
      e.width,
      e.height,
      variableFxConfiguredIcon,
      VariableFxConfiguredIcon.resolveAlignment(this.context),
      this.iconContentYOffsetPx,
    );
  }
};
