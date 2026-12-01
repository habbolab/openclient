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
  constructor(e) {
    super(e);
    let t = VariableFxConfigRendererPrebake.getOrCreate(e.config, () => this.createPrebake(e)).data;
    this._assets = t.assets;
    this._backgroundPrebake = t.backgroundPrebake;
    this._barPrebake = t.barPrebake;
    this._foregroundPrebake = t.foregroundPrebake;
    this._iconLayout = t.iconLayout;
    this._layout = t.layout;
    this._overlays = t.overlays;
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
          r.drawLayer(this.resolveBarPrebakeOrCache(), 0, 0, BlendMode.NORMAL, 255, this.createFillClip(a));
        }
        r.drawLayer(this._foregroundPrebake, 0, 0, BlendMode.NORMAL, 255);
      } finally {
        t.unlock();
      }
    }
  }
  dispose() {
    super.dispose();
    this._barCache?.dispose();
    this._barCache = null;
  }
  static resolveArrowProgressBarArrowCount(e, t) {
    return VariableFxSegmentedProgress.resolveSegmentCount(e, t, this.resolveDefaultArrowProgressBarArrowCount);
  }
  static resolveArrowProgressBarFrameWidth(e, t) {
    return this.FRAME_SIDE_WIDTH * 2 + this.resolveArrowProgressBarArrowCount(e, t) * this.ARROW_WIDTH;
  }
  static resolveDefaultArrowProgressBarArrowCount(e) {
    switch (e) {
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
  createPrebake(e) {
    let t = this.resolveLayout(e.config.width, e.config.extra);
    let r = this.resolveAssets();
    let a = VariableFxConfiguredIcon.resolve(e);
    let s = this.resolveIconOverlayLayout(t, a);
    let o = VariableFxColorType.resolvePaintColor(e.config.color, e.config.extra);
    let d = this.resolveOverlays(r, o.isMetallic);
    let c = this.createTransparentBitmap(s.frameWidth, s.frameHeight);
    let f = this.createTransparentBitmap(s.frameWidth, s.frameHeight);
    let l = VariableFxColorType.isDynamicPaintColor(e.config.color)
      ? null
      : this.createTransparentBitmap(s.frameWidth, s.frameHeight);
    this.prebakeBackground(c, r, t, s);
    this.prebakeForeground(f, r, t, s, a);
    if (l != null) {
      this.drawBarBitmap(l, (4278190080 | o.rgb) >>> 0, r, d, t, s);
    }
    return new VariableFxGenericRendererPrebake(
      { assets: r, backgroundPrebake: c, barPrebake: l, foregroundPrebake: f, iconLayout: s, layout: t, overlays: d },
      () => {
        c.dispose();
        f.dispose();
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
  prebakeForeground(e, t, r, a, s) {
    let o = this.createFillClip(r.fillWidth, r, a);
    e.lock();
    try {
      let d = new VariableFxBitmapComposer(e);
      d.clear(0);
      d.drawLayer(t.splitterLeft, a.contentX + (r.fillX | 0), a.contentY + (r.fillY | 0), BlendMode.NORMAL, 255, o);
      for (
        let c = ArrowProgressBarRenderer.FIRST_SPLITTER_X;
        c < (r.fillWidth | 0);
        c += ArrowProgressBarRenderer.ARROW_WIDTH
      )
        d.drawLayer(t.splitter, a.contentX + (r.fillX | 0) + c, a.contentY + (r.fillY | 0), BlendMode.NORMAL, 255, o);
      if (s != null) {
        d.drawLayer(s.bitmapData, a.iconX, a.iconY, BlendMode.NORMAL, 255);
      }
    } finally {
      e.unlock();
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
  drawBarBitmap(e, t, r, a, s, o) {
    let d = this.createBarChunkBitmap(t, r, a);
    let c = this.createFillClip(s.fillWidth, s, o);
    e.lock();
    try {
      let f = new VariableFxBitmapComposer(e);
      f.clear(0);
      for (let l = 0; l < (s.fillWidth | 0); l += ArrowProgressBarRenderer.ARROW_WIDTH)
        f.drawLayer(d, o.contentX + (s.fillX | 0) + l, o.contentY + (s.fillY | 0), BlendMode.NORMAL, 255, c);
    } finally {
      e.unlock();
      d.dispose();
    }
  }
  createBarChunkBitmap(e, t, r) {
    let a = this.createTransparentBitmap(
      ArrowProgressBarRenderer.BAR_CHUNK_WIDTH,
      ArrowProgressBarRenderer.FILL_HEIGHT,
    );
    a.lock();
    try {
      let s = new VariableFxBitmapComposer(a);
      s.clear(0);
      s.drawTintedLayer(t.barChunk, 0, 0, e, BlendMode.NORMAL, 255);
      if (t.metallic != null) {
        s.drawLayer(t.metallic, 0, 0, BlendMode.ADD, 255);
      }
      for (let o of r) s.drawLayer(o.layer, 0, 0, o.blendMode, 255);
    } finally {
      a.unlock();
    }
    return a;
  }
  createFillClip(e = -1, t = this._layout, r = this._iconLayout) {
    return new VariableFxClipRect(
      r.contentX + (t.fillX | 0),
      r.contentY + (t.fillY | 0),
      e < 0 ? t.fillWidth | 0 : e,
      t.fillHeight,
    );
  }
  resolveAssets() {
    let e = VariableFxColorType.resolvePaintColor(this.context.config.color, this.context.config.extra).isMetallic;
    let t = ArrowProgressBarRenderer.ARROW_BAR_ASSET_NAMES;
    return {
      background: this.getLayer(t.background),
      barChunk: this.getLayer(t.barChunk),
      darkening: this.getLayer(t.darkening),
      lighting: this.getLayer(t.lighting),
      metallic: e ? this.getLayer(t.metallic) : null,
      splitter: this.getLayer(t.splitter),
      splitterLeft: this.getLayer(t.splitterLeft),
    };
  }
  resolveOverlays(e, t) {
    return t
      ? [
          { blendMode: BlendMode.ADD, layer: e.lighting },
          { blendMode: BlendMode.MULTIPLY, layer: e.darkening },
          { blendMode: BlendMode.ADD, layer: e.lighting },
          { blendMode: BlendMode.MULTIPLY, layer: e.darkening },
        ]
      : [
          { blendMode: BlendMode.MULTIPLY, layer: e.darkening },
          { blendMode: BlendMode.ADD, layer: e.lighting },
        ];
  }
  getLayer(e) {
    let t = this.context.assetProvider?.getBitmapData(e);
    if (t == null) throw new Error("Missing Variable FX arrow progress bar layer '" + e + "'.");
    return t;
  }
  resolveIconOverlayLayout(e, t) {
    return VariableFxConfiguredIcon.resolveBarIconOverlayLayout(
      e.width,
      e.height,
      t,
      VariableFxConfiguredIcon.resolveAlignment(this.context),
    );
  }
  resolveLayout(e, t) {
    let r = ArrowProgressBarRenderer.resolveArrowProgressBarArrowCount(e, t);
    let a = r * ArrowProgressBarRenderer.ARROW_WIDTH;
    return {
      arrowCount: r,
      fillHeight: ArrowProgressBarRenderer.FILL_HEIGHT,
      fillWidth: a,
      fillX: ArrowProgressBarRenderer.FRAME_SIDE_WIDTH,
      fillY: ArrowProgressBarRenderer.FILL_Y,
      height: ArrowProgressBarRenderer.FRAME_HEIGHT,
      sliceLeftWidth: ArrowProgressBarRenderer.FRAME_SIDE_WIDTH,
      sliceRightWidth: ArrowProgressBarRenderer.FRAME_SIDE_WIDTH,
      width: a + ArrowProgressBarRenderer.FRAME_SIDE_WIDTH * 2,
    };
  }
  createTransparentBitmap(e, t) {
    return new BitmapData(e, t, true, 0);
  }
};
