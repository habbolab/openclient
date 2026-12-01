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
  constructor(e) {
    super(e);
    let t = VariableFxConfigRendererPrebake.getOrCreate(e.config, () => this.createPrebake(e)).data;
    this._assets = t.assets;
    this._backgroundPrebake = t.backgroundPrebake;
    this._barEndPrebake = t.barEndPrebake;
    this._barPrebake = t.barPrebake;
    this._barShapePrebake = t.barShapePrebake;
    this._foregroundPrebake = t.foregroundPrebake;
    this._iconLayout = t.iconLayout;
    this._layout = t.layout;
    this._overlays = t.overlays;
    this._stripesOverlayPrebake = t.stripesOverlayPrebake;
    this._stripesOverlayShapePrebake = t.stripesOverlayShapePrebake;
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
    let t = this.mutableFrame.bitmapData;
    if (t != null) {
      t.lock();
      try {
        let r = new VariableFxBitmapComposer(t);
        let a = this.calculateFilledPixelWidth();
        r.drawLayer(this._backgroundPrebake, 0, 0, BlendMode.NORMAL, 255);
        if (a > 0) {
          let s = this.createFillClip(a);
          r.drawLayer(this.resolveBarPrebakeOrCache(), 0, 0, BlendMode.NORMAL, 255, s);
          if (this.shouldDrawBarEnd(a)) {
            r.drawLayer(
              this.resolveBarEndPrebakeOrCache(),
              this._iconLayout.contentX + (this._layout.fillX | 0) + a - StripedProgressBarRenderer.BAR_END_WIDTH,
              0,
              BlendMode.NORMAL,
              255,
              this.createFillClip(this._layout.fillWidth),
            );
          }
          r.drawLayer(
            this.resolveStripesOverlayPrebakeOrCache(),
            this.resolveStripeLayerX(e),
            0,
            BlendMode.MULTIPLY,
            255,
            s,
          );
        }
        if (this._foregroundPrebake != null) {
          r.drawLayer(this._foregroundPrebake, 0, 0, BlendMode.NORMAL, 255);
        }
      } finally {
        t.unlock();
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
  createPrebake(e) {
    let t = this.resolveLayout(e.config.width);
    let r = this.resolveAssets();
    let a = VariableFxConfiguredIcon.resolve(e);
    let s = this.resolveIconOverlayLayout(t, a);
    let o = VariableFxColorType.resolvePaintColor(e.config.color, e.config.extra);
    let d = this.resolveOverlays(r);
    let c = VariableFxColorType.isDynamicPaintColor(e.config.color);
    let f = this.createTransparentBitmap(s.frameWidth, s.frameHeight);
    let l = this.createTransparentBitmap(s.frameWidth, s.frameHeight);
    let b = s.hasIcon ? this.createTransparentBitmap(s.frameWidth, s.frameHeight) : null;
    let _ = this.createTransparentBitmap(
      s.frameWidth + StripedProgressBarRenderer.STRIPE_PERIOD_PX + r.stripe.width,
      s.frameHeight,
    );
    let u = c ? null : this.createTransparentBitmap(s.frameWidth, s.frameHeight);
    let p = c ? null : this.createTransparentBitmap(StripedProgressBarRenderer.BAR_END_WIDTH, s.frameHeight);
    let m = c ? null : this.createTransparentBitmap(_.width, _.height);
    this.prebakeBackground(f, r, t, s);
    this.prebakeBarShape(l, r, t, s);
    this.prebakeForeground(b, a, s);
    this.prebakeStripesOverlayShape(_, r, t, s);
    if (u != null && p != null && m != null) {
      this.drawBarBitmap(u, p, (4278190080 | o.rgb) >>> 0, l, r, d, t, s);
      this.drawStripesOverlayBitmap(m, (4278190080 | this.resolveStripeRgb(o.rgb)) >>> 0, _);
    }
    return new VariableFxGenericRendererPrebake(
      {
        assets: r,
        backgroundPrebake: f,
        barEndPrebake: p,
        barPrebake: u,
        barShapePrebake: l,
        foregroundPrebake: b,
        iconLayout: s,
        layout: t,
        overlays: d,
        stripesOverlayPrebake: m,
        stripesOverlayShapePrebake: _,
      },
      () => {
        f.dispose();
        l.dispose();
        _.dispose();
        u?.dispose();
        p?.dispose();
        b?.dispose();
        m?.dispose();
      },
    );
  }
  prebakeBackground(e, t, r, a) {
    e.lock();
    try {
      let s = new VariableFxBitmapComposer(e);
      s.clear(0);
      s.drawThreeSlice(
        t.background,
        VariableFxBarSliceUtils.resolveBackgroundSliceLeftWidth(r),
        VariableFxBarSliceUtils.resolveBackgroundSliceRightWidth(r),
        r.width,
        a.contentX,
        a.contentY,
        BlendMode.NORMAL,
        255,
      );
    } finally {
      e.unlock();
    }
  }
  prebakeBarShape(e, t, r, a) {
    e.lock();
    try {
      let s = new VariableFxBitmapComposer(e);
      s.clear(0);
      s.drawThreeSlice(
        t.bar,
        r.sliceLeftWidth,
        r.sliceRightWidth,
        r.fillWidth,
        a.contentX + (r.fillX | 0),
        a.contentY + (r.fillY | 0),
        BlendMode.NORMAL,
        255,
      );
    } finally {
      e.unlock();
    }
  }
  prebakeForeground(e, t, r) {
    if (!(e == null || t == null)) {
      e.lock();
      try {
        let a = new VariableFxBitmapComposer(e);
        a.clear(0);
        a.drawLayer(t.bitmapData, r.iconX, r.iconY, BlendMode.NORMAL, 255);
      } finally {
        e.unlock();
      }
    }
  }
  prebakeStripesOverlayShape(e, t, r, a) {
    e.lock();
    try {
      let s = new VariableFxBitmapComposer(e);
      s.clear(0);
      for (
        let o = 0;
        o <= (r.fillWidth | 0) + StripedProgressBarRenderer.STRIPE_PERIOD_PX;
        o += StripedProgressBarRenderer.STRIPE_PERIOD_PX
      )
        s.drawLayer(t.stripe, a.contentX + (r.fillX | 0) + o, a.contentY + (r.fillY | 0), BlendMode.NORMAL, 255);
    } finally {
      e.unlock();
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
    let e = this.displayedFillArgb;
    if (this._barCacheFillArgb !== (e | 0)) {
      this._barCacheFillArgb = e | 0;
      this.drawBarBitmap(
        this._barCache,
        this._barEndCache,
        e,
        this._barShapePrebake,
        this._assets,
        this._overlays,
        this._layout,
        this._iconLayout,
      );
    }
  }
  drawBarBitmap(e, t, r, a, s, o, d, c) {
    e.lock();
    t.lock();
    try {
      let f = new VariableFxBitmapComposer(e);
      f.clear(0);
      f.drawTintedLayer(a, 0, 0, r, BlendMode.NORMAL, 255);
      if (s.metallic != null) {
        this.drawFullFillLayer(
          f,
          s.metallic,
          BlendMode.ADD,
          d,
          c,
          StripedProgressBarRenderer.LIGHTING_SLICE_LEFT_WIDTH,
          StripedProgressBarRenderer.OVERLAY_SLICE_WIDTH,
        );
      }
      for (let l of o) this.drawFullFillLayer(f, l.layer, l.blendMode, d, c, l.sliceLeftWidth, l.sliceRightWidth);
      this.drawBarEndBitmap(t, e, d, c);
    } finally {
      t.unlock();
      e.unlock();
    }
  }
  drawStripesOverlayBitmap(e, t, r) {
    e.lock();
    try {
      let a = new VariableFxBitmapComposer(e);
      a.clear(0);
      a.drawTintedLayer(r, 0, 0, t, BlendMode.NORMAL, 255);
    } finally {
      e.unlock();
    }
  }
  drawBarEndBitmap(e, t, r, a) {
    let s = new VariableFxBitmapComposer(e);
    s.clear(0);
    s.drawLayer(
      t,
      -(a.contentX + (r.fillX | 0) + (r.fillWidth | 0) - StripedProgressBarRenderer.BAR_END_WIDTH),
      0,
      BlendMode.NORMAL,
      255,
    );
  }
  drawFullFillLayer(e, t, r, a, s, o, d) {
    e.drawRepeatedThreeSlice(t, o, d, a.fillWidth, s.contentX + (a.fillX | 0), s.contentY + (a.fillY | 0), r, 255);
  }
  createFillClip(e, t = this._layout, r = this._iconLayout) {
    return new VariableFxClipRect(r.contentX + (t.fillX | 0), r.contentY + (t.fillY | 0), e, t.fillHeight);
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
    let e = VariableFxColorType.resolvePaintColor(this.context.config.color, this.context.config.extra).isMetallic;
    let t = StripedProgressBarRenderer.STRIPED_BAR_ASSET_NAMES;
    return {
      background: this.getLayer(t.background),
      bar: this.getLayer(t.bar),
      darkening: this.getLayer(e ? t.darkeningMetallic : t.darkening),
      lighting: this.getLayer(e ? t.lightingMetallic : t.lighting),
      metallic: e ? this.getLayer(t.metallic) : null,
      stripe: this.getLayer(t.stripe),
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
    let t = this.context.assetProvider?.getBitmapData(e);
    if (t == null) throw new Error("Missing Variable FX striped progress bar layer '" + e + "'.");
    return t;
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
  resolveIconOverlayLayout(e, t) {
    return VariableFxConfiguredIcon.resolveBarIconOverlayLayout(
      e.width,
      e.height,
      t,
      VariableFxConfiguredIcon.resolveAlignment(this.context),
    );
  }
  createTransparentBitmap(e, t) {
    return new BitmapData(e, t, true, 0);
  }
};
