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
  constructor(e) {
    super(e);
    let t = VariableFxConfigRendererPrebake.getOrCreate(e.config, () => this.createPrebake(e)).data;
    this._assets = t.assets;
    this._backgroundPrebake = t.backgroundPrebake;
    this._barPrebake = t.barPrebake;
    this._foregroundPrebake = t.foregroundPrebake;
    this._iconLayout = t.iconLayout;
    this._layout = t.layout;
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
          r.drawLayer(this.resolveBarPrebakeOrCache(), 0, 0, BlendMode.NORMAL, 255, this.resolveProgressClip(a));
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
  static resolveBlockProgressBarBlockCount(e, t) {
    return VariableFxSegmentedProgress.resolveSegmentCount(e, t, this.resolveDefaultBlockProgressBarBlockCount);
  }
  static resolveDefaultBlockProgressBarBlockCount(e) {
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
    let d = this.createTransparentBitmap(s.frameWidth, s.frameHeight);
    let c = this.createTransparentBitmap(s.frameWidth, s.frameHeight);
    let f = VariableFxColorType.isDynamicPaintColor(e.config.color)
      ? null
      : this.createTransparentBitmap(s.frameWidth, s.frameHeight);
    this.prebakeBackground(d, r, t, s);
    this.prebakeForeground(c, r, t, s, a);
    if (f != null) {
      this.drawBarBitmap(f, (4278190080 | o.rgb) >>> 0, r, t, s);
    }
    return new VariableFxGenericRendererPrebake(
      { assets: r, backgroundPrebake: d, barPrebake: f, foregroundPrebake: c, iconLayout: s, layout: t },
      () => {
        d.dispose();
        c.dispose();
        f?.dispose();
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
    e.lock();
    try {
      let o = new VariableFxBitmapComposer(e);
      o.clear(0);
      this.drawSplitters(o, t.splitters, a.contentX, a.contentY, r);
      if (s != null) {
        o.drawLayer(s.bitmapData, a.iconX, a.iconY, BlendMode.NORMAL, 255);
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
          this.drawBarBitmap(this._barCache, this.displayedFillArgb, this._assets, this._layout, this._iconLayout)),
        this._barCache);
  }
  drawBarBitmap(e, t, r, a, s) {
    let o = s.contentX;
    let d = s.contentY;
    let c = this.resolveProgressClip(a.fillWidth, a, s);
    e.lock();
    try {
      let f = new VariableFxBitmapComposer(e);
      f.clear(0);
      f.fillRect(o + (a.fillX | 0), d + (a.fillY | 0), a.fillWidth, a.fillHeight, t);
      this.drawRepeatedFillLayer(f, r.bar, BlendMode.MULTIPLY, o, d, c, a);
      if (r.metallic != null) {
        this.drawRepeatedFillLayer(f, r.metallic, BlendMode.NORMAL, o, d, c, a);
      }
      for (let l of r.overlays) this.drawRepeatedFillLayer(f, l.layer, l.blendMode, o, d, c, a);
    } finally {
      e.unlock();
    }
  }
  drawRepeatedFillLayer(e, t, r, a, s, o, d) {
    if (!(o.width <= 0)) {
      e.drawTiledChunk(
        t,
        new VariableFxClipRect(0, 0, BlockProgressBarRenderer.BLOCK_STEP_WIDTH, d.fillHeight),
        a + (d.fillX | 0),
        s + (d.fillY | 0),
        d.fillWidth,
        d.fillHeight,
        r,
        255,
        o,
      );
    }
  }
  drawSplitters(e, t, r, a, s) {
    for (let o = 1; o <= (s.blockCount | 0); o++) {
      let d = r + (s.fillX | 0) + o * BlockProgressBarRenderer.BLOCK_STEP_WIDTH - (s.splitterWidth | 0);
      e.drawTiledChunk(
        t,
        new VariableFxClipRect(0, s.fillY, s.splitterWidth, s.fillHeight),
        d,
        a + (s.fillY | 0),
        s.splitterWidth,
        s.fillHeight,
        BlendMode.NORMAL,
        255,
      );
    }
  }
  resolveProgressClip(e, t = this._layout, r = this._iconLayout) {
    return new VariableFxClipRect(r.contentX + (t.fillX | 0), r.contentY + (t.fillY | 0), e, t.fillHeight);
  }
  resolveAssets() {
    let e = VariableFxColorType.resolvePaintColor(this.context.config.color, this.context.config.extra).isMetallic;
    let t = BlockProgressBarRenderer.BLOCK_BAR_ASSET_NAMES;
    let r = this.getLayer(t.darkening);
    let a = this.getLayer(t.lighting);
    return {
      background: this.getLayer(t.background),
      bar: this.getLayer(t.bar),
      metallic: e ? this.getLayer(t.metallic) : null,
      splitters: this.getLayer(t.splitters),
      overlays: e
        ? [
            { blendMode: BlendMode.ADD, layer: a },
            { blendMode: BlendMode.MULTIPLY, layer: r },
            { blendMode: BlendMode.ADD, layer: a },
            { blendMode: BlendMode.MULTIPLY, layer: r },
          ]
        : [
            { blendMode: BlendMode.MULTIPLY, layer: r },
            { blendMode: BlendMode.ADD, layer: a },
          ],
    };
  }
  getLayer(e) {
    let t = this.context.assetProvider?.getBitmapData(e);
    if (t == null) throw new Error("Missing Variable FX block progress bar layer '" + e + "'.");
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
    let r = BlockProgressBarRenderer.resolveBlockProgressBarBlockCount(e, t);
    let a = r * BlockProgressBarRenderer.BLOCK_WIDTH + (r - 1) * BlockProgressBarRenderer.SPLITTER_WIDTH;
    return {
      blockCount: r,
      blockWidth: BlockProgressBarRenderer.BLOCK_WIDTH,
      fillHeight: BlockProgressBarRenderer.FILL_HEIGHT,
      fillWidth: a,
      fillX: BlockProgressBarRenderer.FRAME_SIDE_WIDTH,
      fillY: BlockProgressBarRenderer.FILL_Y,
      height: BlockProgressBarRenderer.FRAME_HEIGHT,
      sliceLeftWidth: BlockProgressBarRenderer.FRAME_SIDE_WIDTH,
      sliceRightWidth: BlockProgressBarRenderer.FRAME_SIDE_WIDTH,
      splitterWidth: BlockProgressBarRenderer.SPLITTER_WIDTH,
      width: a + BlockProgressBarRenderer.FRAME_SIDE_WIDTH * 2,
    };
  }
  createTransparentBitmap(e, t) {
    return new BitmapData(e, t, true, 0);
  }
};
