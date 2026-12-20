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
          let fillClip = this.createFillClip(a);
          variableFxBitmapComposer.drawLayer(this.resolveBarPrebakeOrCache(), 0, 0, BlendMode.NORMAL, 255, fillClip);
          if (this.shouldDrawBarEnd(a)) {
            variableFxBitmapComposer.drawLayer(
              this.resolveBarEndPrebakeOrCache(),
              this._iconLayout.contentX + (this._layout.fillX | 0) + a - StripedProgressBarRenderer.BAR_END_WIDTH,
              0,
              BlendMode.NORMAL,
              255,
              this.createFillClip(this._layout.fillWidth),
            );
          }
          variableFxBitmapComposer.drawLayer(
            this.resolveStripesOverlayPrebakeOrCache(),
            this.resolveStripeLayerX(e),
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
  hasRendererSpecificRenderChange(e) {
    return this.calculateFilledPixelWidth() > 0 && this.resolveStripePhase(e) !== this._lastRenderedStripePhase;
  }
  didRenderFrame(e) {
    this._lastRenderedStripePhase = this.resolveStripePhase(e);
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
  static resolveStripedProgressBarFrameWidth(e) {
    switch (e) {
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
    let t = this.resolveLayout(variableFxRendererContext.config.width);
    let r = this.resolveAssets();
    let a = VariableFxConfiguredIcon.resolve(variableFxRendererContext);
    let s = this.resolveIconOverlayLayout(t, a);
    let o = VariableFxColorType.resolvePaintColor(
      variableFxRendererContext.config.color,
      variableFxRendererContext.config.extra,
    );
    let d = this.resolveOverlays(r);
    let c = VariableFxColorType.isDynamicPaintColor(variableFxRendererContext.config.color);
    let transparentBitmap = this.createTransparentBitmap(s.frameWidth, s.frameHeight);
    let transparentBitmap2 = this.createTransparentBitmap(s.frameWidth, s.frameHeight);
    let b = s.hasIcon ? this.createTransparentBitmap(s.frameWidth, s.frameHeight) : null;
    let transparentBitmap3 = this.createTransparentBitmap(
      s.frameWidth + StripedProgressBarRenderer.STRIPE_PERIOD_PX + r.stripe.width,
      s.frameHeight,
    );
    let u = c ? null : this.createTransparentBitmap(s.frameWidth, s.frameHeight);
    let p = c ? null : this.createTransparentBitmap(StripedProgressBarRenderer.BAR_END_WIDTH, s.frameHeight);
    let m = c ? null : this.createTransparentBitmap(transparentBitmap3.width, transparentBitmap3.height);
    this.prebakeBackground(transparentBitmap, r, t, s);
    this.prebakeBarShape(transparentBitmap2, r, t, s);
    this.prebakeForeground(b, a, s);
    this.prebakeStripesOverlayShape(transparentBitmap3, r, t, s);
    if (u != null && p != null && m != null) {
      this.drawBarBitmap(u, p, (4278190080 | o.rgb) >>> 0, transparentBitmap2, r, d, t, s);
      this.drawStripesOverlayBitmap(m, (4278190080 | this.resolveStripeRgb(o.rgb)) >>> 0, transparentBitmap3);
    }
    return new VariableFxGenericRendererPrebake(
      {
        assets: r,
        backgroundPrebake: transparentBitmap,
        barEndPrebake: p,
        barPrebake: u,
        barShapePrebake: transparentBitmap2,
        foregroundPrebake: b,
        iconLayout: s,
        layout: t,
        overlays: d,
        stripesOverlayPrebake: m,
        stripesOverlayShapePrebake: transparentBitmap3,
      },
      () => {
        transparentBitmap.dispose();
        transparentBitmap2.dispose();
        transparentBitmap3.dispose();
        u?.dispose();
        p?.dispose();
        b?.dispose();
        m?.dispose();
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
  prebakeBarShape(bitmapData, t, r, variableFxIconOverlayLayout) {
    bitmapData.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
      variableFxBitmapComposer.clear(0);
      variableFxBitmapComposer.drawThreeSlice(
        t.bar,
        r.sliceLeftWidth,
        r.sliceRightWidth,
        r.fillWidth,
        variableFxIconOverlayLayout.contentX + (r.fillX | 0),
        variableFxIconOverlayLayout.contentY + (r.fillY | 0),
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
  prebakeStripesOverlayShape(bitmapData, t, r, variableFxIconOverlayLayout) {
    bitmapData.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
      variableFxBitmapComposer.clear(0);
      for (
        let i = 0;
        i <= (r.fillWidth | 0) + StripedProgressBarRenderer.STRIPE_PERIOD_PX;
        i += StripedProgressBarRenderer.STRIPE_PERIOD_PX
      )
        variableFxBitmapComposer.drawLayer(
          t.stripe,
          variableFxIconOverlayLayout.contentX + (r.fillX | 0) + i,
          variableFxIconOverlayLayout.contentY + (r.fillY | 0),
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
    let e = (4278190080 | this.resolveStripeRgb(this.displayedFillArgb & 16777215)) >>> 0;
    if (this._stripesOverlayCachePhase !== (e | 0)) {
      this._stripesOverlayCachePhase = e | 0;
      this.drawStripesOverlayBitmap(this._stripesOverlayCache, e, this._stripesOverlayShapePrebake);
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
  drawBarBitmap(e, t, r, a, s, o, d, variableFxIconOverlayLayout) {
    e.lock();
    t.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(e);
      variableFxBitmapComposer.clear(0);
      variableFxBitmapComposer.drawTintedLayer(a, 0, 0, r, BlendMode.NORMAL, 255);
      if (s.metallic != null) {
        this.drawFullFillLayer(
          variableFxBitmapComposer,
          s.metallic,
          BlendMode.ADD,
          d,
          variableFxIconOverlayLayout,
          StripedProgressBarRenderer.LIGHTING_SLICE_LEFT_WIDTH,
          StripedProgressBarRenderer.OVERLAY_SLICE_WIDTH,
        );
      }
      for (let l of o)
        this.drawFullFillLayer(
          variableFxBitmapComposer,
          l.layer,
          l.blendMode,
          d,
          variableFxIconOverlayLayout,
          l.sliceLeftWidth,
          l.sliceRightWidth,
        );
      this.drawBarEndBitmap(t, e, d, variableFxIconOverlayLayout);
    } finally {
      t.unlock();
      e.unlock();
    }
  }
  drawStripesOverlayBitmap(e, t, r) {
    e.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(e);
      variableFxBitmapComposer.clear(0);
      variableFxBitmapComposer.drawTintedLayer(r, 0, 0, t, BlendMode.NORMAL, 255);
    } finally {
      e.unlock();
    }
  }
  drawBarEndBitmap(e, t, r, variableFxIconOverlayLayout) {
    let variableFxBitmapComposer = new VariableFxBitmapComposer(e);
    variableFxBitmapComposer.clear(0);
    variableFxBitmapComposer.drawLayer(
      t,
      -(
        variableFxIconOverlayLayout.contentX +
        (r.fillX | 0) +
        (r.fillWidth | 0) -
        StripedProgressBarRenderer.BAR_END_WIDTH
      ),
      0,
      BlendMode.NORMAL,
      255,
    );
  }
  drawFullFillLayer(variableFxBitmapComposer, bitmapData, r, a, variableFxIconOverlayLayout, o, d) {
    variableFxBitmapComposer.drawRepeatedThreeSlice(
      bitmapData,
      o,
      d,
      a.fillWidth,
      variableFxIconOverlayLayout.contentX + (a.fillX | 0),
      variableFxIconOverlayLayout.contentY + (a.fillY | 0),
      r,
      255,
    );
  }
  createFillClip(e, t = this._layout, variableFxIconOverlayLayout = this._iconLayout) {
    return new VariableFxClipRect(
      variableFxIconOverlayLayout.contentX + (t.fillX | 0),
      variableFxIconOverlayLayout.contentY + (t.fillY | 0),
      e,
      t.fillHeight,
    );
  }
  shouldDrawBarEnd(e) {
    return e >= StripedProgressBarRenderer.BAR_END_MINIMUM_FILL_WIDTH;
  }
  resolveStripeLayerX(e) {
    return this.resolveStripePhase(e) - StripedProgressBarRenderer.STRIPE_PERIOD_PX;
  }
  resolveStripePhase(e) {
    return e <= 0
      ? 0
      : ((e / StripedProgressBarRenderer.STRIPE_STEP_MS) | 0) % StripedProgressBarRenderer.STRIPE_PERIOD_PX;
  }
  resolveStripeRgb(e) {
    return VariableFxColorUtils.scaleRgbValueInHsv(e, StripedProgressBarRenderer.STRIPE_VALUE_SCALE);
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
  resolveOverlays(e) {
    return [
      {
        blendMode: BlendMode.MULTIPLY,
        layer: e.darkening,
        sliceLeftWidth: StripedProgressBarRenderer.OVERLAY_SLICE_WIDTH,
        sliceRightWidth: StripedProgressBarRenderer.OVERLAY_SLICE_WIDTH,
      },
      {
        blendMode: BlendMode.ADD,
        layer: e.lighting,
        sliceLeftWidth: StripedProgressBarRenderer.LIGHTING_SLICE_LEFT_WIDTH,
        sliceRightWidth: StripedProgressBarRenderer.OVERLAY_SLICE_WIDTH,
      },
    ];
  }
  getLayer(e) {
    let bitmapData = this.context.assetProvider?.getBitmapData(e);
    if (bitmapData == null) throw new Error("Missing Variable FX striped progress bar layer '" + e + "'.");
    return bitmapData;
  }
  resolveLayout(e) {
    let t = StripedProgressBarRenderer.resolveStripedProgressBarFrameWidth(e);
    return {
      fillHeight: StripedProgressBarRenderer.FILL_HEIGHT,
      fillWidth: Math.max(0, t - StripedProgressBarRenderer.FRAME_SIDE_WIDTH * 2),
      fillX: StripedProgressBarRenderer.FRAME_SIDE_WIDTH,
      fillY: StripedProgressBarRenderer.FILL_Y,
      height: StripedProgressBarRenderer.FRAME_HEIGHT,
      sliceLeftWidth: StripedProgressBarRenderer.FRAME_SIDE_WIDTH,
      sliceRightWidth: StripedProgressBarRenderer.FRAME_SIDE_WIDTH,
      width: t,
    };
  }
  resolveIconOverlayLayout(e, variableFxConfiguredIcon) {
    return VariableFxConfiguredIcon.resolveBarIconOverlayLayout(
      e.width,
      e.height,
      variableFxConfiguredIcon,
      VariableFxConfiguredIcon.resolveAlignment(this.context),
    );
  }
  createTransparentBitmap(e, t) {
    return new BitmapData(e, t, true, 0);
  }
};
