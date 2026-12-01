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
  constructor(e) {
    super(e);
    let t = VariableFxConfigRendererPrebake.getOrCreate(e.config, () => this.createPrebake(e)).data;
    this._assets = t.assets;
    this._backgroundPrebake = t.backgroundPrebake;
    this._barEndPrebake = t.barEndPrebake;
    this._barPrebake = t.barPrebake;
    this._icon = t.icon;
    this._iconLayout = t.iconLayout;
    this._layout = t.layout;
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
    let t = this.mutableFrame.bitmapData;
    if (t != null) {
      t.lock();
      try {
        let r = new VariableFxBitmapComposer(t);
        let a = this.calculateFilledPixelWidth();
        r.drawLayer(this._backgroundPrebake, 0, 0, BlendMode.NORMAL, 255);
        if (a > 0) {
          r.drawLayer(this.resolveBarPrebakeOrCache(), 0, 0, BlendMode.NORMAL, 255, this.resolveBarBodyClip(a));
          if (this.shouldDrawBarEnd(a)) {
            r.drawLayer(
              this.resolveBarEndPrebakeOrCache(),
              this._iconLayout.contentX + (this._layout.fillX | 0) + a - this.barEndWidthPx,
              this._iconLayout.contentY,
              BlendMode.NORMAL,
              255,
              this.resolveBarEndClip(a),
            );
          }
        }
        this.drawIconOverlay(r, this._layout, this._iconLayout, this._icon);
      } finally {
        t.unlock();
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
  drawIconOverlay(e, t, r, a) {
    if (a != null) {
      e.drawLayer(a.bitmapData, r.iconX, r.iconY, BlendMode.NORMAL, 255);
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
  resolveMetallicOverlays(e, t) {
    return [
      { blendMode: BlendMode.ADD, layer: t },
      { blendMode: BlendMode.MULTIPLY, layer: e },
      { blendMode: BlendMode.ADD, layer: t },
      { blendMode: BlendMode.MULTIPLY, layer: e },
    ];
  }
  resolveNormalOverlays(e, t) {
    return [
      { blendMode: BlendMode.MULTIPLY, layer: e },
      { blendMode: BlendMode.ADD, layer: t },
    ];
  }
  createPrebake(e) {
    let t = this.resolveLayout(e.config.width);
    let r = this.resolveAssets();
    let a = VariableFxConfiguredIcon.resolve(e);
    let s = this.resolveIconOverlayLayout(t, a);
    let o = VariableFxColorType.resolvePaintColor(e.config.color, e.config.extra);
    let d = VariableFxColorType.isDynamicPaintColor(e.config.color);
    let c = this.createTransparentBitmap(s.frameWidth, s.frameHeight);
    let f = d ? null : this.createTransparentBitmap(s.frameWidth, s.frameHeight);
    let l = d ? null : this.createTransparentBitmap(this.barEndWidthPx, t.height);
    this.prebakeBackground(c, r, t, s);
    if (f != null && l != null) {
      this.drawBarBitmap(f, l, (4278190080 | o.rgb) >>> 0, r, t, s);
    }
    return new VariableFxGenericRendererPrebake(
      { assets: r, backgroundPrebake: c, barEndPrebake: l, barPrebake: f, icon: a, iconLayout: s, layout: t },
      () => {
        c.dispose();
        f?.dispose();
        l?.dispose();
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
  resolveBarPrebakeOrCache() {
    return this._barPrebake != null ? this._barPrebake : (this.resolveDynamicBarCaches(), this._barCache);
  }
  resolveBarEndPrebakeOrCache() {
    return this._barEndPrebake != null ? this._barEndPrebake : (this.resolveDynamicBarCaches(), this._barEndCache);
  }
  resolveDynamicBarCaches() {
    let e = this.displayedFillArgb;
    if (this._barCacheFillArgb !== (e | 0)) {
      this._barCacheFillArgb = e | 0;
      this.drawBarBitmap(this._barCache, this._barEndCache, e, this._assets, this._layout, this._iconLayout);
    }
  }
  drawBarBitmap(e, t, r, a, s, o) {
    e.lock();
    t.lock();
    try {
      let d = new VariableFxBitmapComposer(e);
      let c = o.contentX;
      let f = o.contentY;
      d.clear(0);
      d.drawThreeSlice(
        a.bar,
        s.sliceLeftWidth,
        s.sliceRightWidth,
        s.fillWidth,
        c + (s.fillX | 0),
        f + (s.fillY | 0),
        BlendMode.NORMAL,
        255,
        this.resolveFullFillClip(s, o),
        r,
      );
      if (a.metallic != null) {
        this.drawOverlayLayer(d, a.metallic, BlendMode.ADD, s.fillWidth, c, f, s);
      }
      for (let l of a.overlays) this.drawOverlayLayer(d, l.layer, l.blendMode, s.fillWidth, c, f, s);
      this.drawBarEndBitmap(t, e, a, s, o);
    } finally {
      t.unlock();
      e.unlock();
    }
  }
  drawBarEndBitmap(e, t, r, a, s) {
    let o = new VariableFxBitmapComposer(e);
    let d = s.contentX + (a.width | 0) - this.barEndSourceRightPaddingPx - this.barEndWidthPx;
    let c = s.contentY;
    o.clear(0);
    if (this.usesSeparateBarEndOverlaySource) {
      d = s.contentX + (a.width | 0) - this.barEndBaseSourceRightPaddingPx - this.barEndWidthPx;
      o.drawLayer(t, -d, -c, BlendMode.NORMAL, 255);
      if (r.metallic != null) {
        this.drawOverlayEndLayer(o, r.metallic, BlendMode.ADD, a);
      }
      for (let f of r.overlays) this.drawOverlayEndLayer(o, f.layer, f.blendMode, a);
      return;
    }
    o.drawLayer(t, -d, -c, BlendMode.NORMAL, 255);
  }
  drawOverlayEndLayer(e, t, r, a) {
    let s = (a.fillWidth | 0) - this.barEndSourceRightPaddingPx - this.barEndWidthPx;
    e.drawThreeSlice(t, this.overlaySlice.leftWidth, this.overlaySlice.rightWidth, a.fillWidth, -s, a.fillY, r, 255);
  }
  drawOverlayLayer(e, t, r, a, s, o, d, c = null) {
    if (!(a <= 0)) {
      e.drawThreeSlice(
        t,
        this.overlaySlice.leftWidth,
        this.overlaySlice.rightWidth,
        Math.min(d.fillWidth | 0, a),
        s + (d.fillX | 0),
        o + (d.fillY | 0),
        r,
        255,
        c,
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
  resolveFullFillClip(e, t) {
    return new VariableFxClipRect(t.contentX + (e.fillX | 0), t.contentY + (e.fillY | 0), e.fillWidth, e.fillHeight);
  }
  createTransparentBitmap(e, t) {
    return new BitmapData(e, t, true, 0);
  }
  resolveAssets() {
    let e = VariableFxColorType.resolvePaintColor(this.context.config.color, this.context.config.extra);
    let t = this.assetNames;
    let r = this.getLayer(t.darkening);
    let a = this.getLayer(t.lighting);
    return {
      background: this.getLayer(t.background),
      bar: this.getLayer(t.bar),
      metallic: e.isMetallic && t.metallic != null ? this.getLayer(t.metallic) : null,
      overlays: e.isMetallic ? this.resolveMetallicOverlays(r, a) : this.resolveNormalOverlays(r, a),
    };
  }
  getLayer(e) {
    let t = this.context.assetProvider?.getBitmapData(e);
    if (t == null) throw new Error("Missing Variable FX " + this.layerDescription + " layer '" + e + "'.");
    return t;
  }
  resolveLayout(e) {
    let t = this.context.assetProvider?.getBitmapData(this.assetNames.background);
    let r = this.baseLayoutMetrics;
    let a = this.resolveFrameWidth(e);
    if (t == null)
      throw new Error("Missing Variable FX " + this.layerDescription + " background layer for layout resolution.");
    return {
      fillHeight: Math.max(1, t.height - (r.fillY | 0) * 2),
      fillWidth: Math.max(0, a - (r.fillX | 0) * 2),
      fillX: r.fillX | 0,
      fillY: r.fillY | 0,
      height: t.height,
      sliceLeftWidth: r.sliceLeftWidth | 0,
      sliceRightWidth: r.sliceRightWidth | 0,
      width: a,
    };
  }
  resolveIconOverlayLayout(e, t) {
    return VariableFxConfiguredIcon.resolveBarIconOverlayLayout(
      e.width,
      e.height,
      t,
      VariableFxConfiguredIcon.resolveAlignment(this.context),
      this.iconContentYOffsetPx,
    );
  }
};
