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
            this.resolveProgressClip(a),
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
  static resolveBlockProgressBarBlockCount(e, map) {
    return VariableFxSegmentedProgress.resolveSegmentCount(e, map, this.resolveDefaultBlockProgressBarBlockCount);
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
  createPrebake(variableFxRendererContext) {
    let t = this.resolveLayout(variableFxRendererContext.config.width, variableFxRendererContext.config.extra);
    let r = this.resolveAssets();
    let a = VariableFxConfiguredIcon.resolve(variableFxRendererContext);
    let s = this.resolveIconOverlayLayout(t, a);
    let o = VariableFxColorType.resolvePaintColor(
      variableFxRendererContext.config.color,
      variableFxRendererContext.config.extra,
    );
    let transparentBitmap = this.createTransparentBitmap(s.frameWidth, s.frameHeight);
    let transparentBitmap2 = this.createTransparentBitmap(s.frameWidth, s.frameHeight);
    let f = VariableFxColorType.isDynamicPaintColor(variableFxRendererContext.config.color)
      ? null
      : this.createTransparentBitmap(s.frameWidth, s.frameHeight);
    this.prebakeBackground(transparentBitmap, r, t, s);
    this.prebakeForeground(transparentBitmap2, r, t, s, a);
    if (f != null) {
      this.drawBarBitmap(f, (4278190080 | o.rgb) >>> 0, r, t, s);
    }
    return new VariableFxGenericRendererPrebake(
      {
        assets: r,
        backgroundPrebake: transparentBitmap,
        barPrebake: f,
        foregroundPrebake: transparentBitmap2,
        iconLayout: s,
        layout: t,
      },
      () => {
        transparentBitmap.dispose();
        transparentBitmap2.dispose();
        f?.dispose();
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
  prebakeForeground(bitmapData, t, r, variableFxIconOverlayLayout, variableFxConfiguredIcon) {
    bitmapData.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
      variableFxBitmapComposer.clear(0);
      this.drawSplitters(
        variableFxBitmapComposer,
        t.splitters,
        variableFxIconOverlayLayout.contentX,
        variableFxIconOverlayLayout.contentY,
        r,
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
  drawBarBitmap(bitmapData, t, r, a, variableFxIconOverlayLayout) {
    let contentX = variableFxIconOverlayLayout.contentX;
    let contentY = variableFxIconOverlayLayout.contentY;
    let c = this.resolveProgressClip(a.fillWidth, a, variableFxIconOverlayLayout);
    bitmapData.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
      variableFxBitmapComposer.clear(0);
      variableFxBitmapComposer.fillRect(
        contentX + (a.fillX | 0),
        contentY + (a.fillY | 0),
        a.fillWidth,
        a.fillHeight,
        t,
      );
      this.drawRepeatedFillLayer(variableFxBitmapComposer, r.bar, BlendMode.MULTIPLY, contentX, contentY, c, a);
      if (r.metallic != null) {
        this.drawRepeatedFillLayer(variableFxBitmapComposer, r.metallic, BlendMode.NORMAL, contentX, contentY, c, a);
      }
      for (let l of r.overlays)
        this.drawRepeatedFillLayer(variableFxBitmapComposer, l.layer, l.blendMode, contentX, contentY, c, a);
    } finally {
      bitmapData.unlock();
    }
  }
  drawRepeatedFillLayer(variableFxBitmapComposer, bitmapData, r, a, s, variableFxClipRect, d) {
    if (!(variableFxClipRect.width <= 0)) {
      variableFxBitmapComposer.drawTiledChunk(
        bitmapData,
        new VariableFxClipRect(0, 0, BlockProgressBarRenderer.BLOCK_STEP_WIDTH, d.fillHeight),
        a + (d.fillX | 0),
        s + (d.fillY | 0),
        d.fillWidth,
        d.fillHeight,
        r,
        255,
        variableFxClipRect,
      );
    }
  }
  drawSplitters(variableFxBitmapComposer, bitmapData, r, a, s) {
    for (let i = 1; i <= (s.blockCount | 0); i++) {
      let d = r + (s.fillX | 0) + i * BlockProgressBarRenderer.BLOCK_STEP_WIDTH - (s.splitterWidth | 0);
      variableFxBitmapComposer.drawTiledChunk(
        bitmapData,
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
  resolveProgressClip(e, t = this._layout, variableFxIconOverlayLayout = this._iconLayout) {
    return new VariableFxClipRect(
      variableFxIconOverlayLayout.contentX + (t.fillX | 0),
      variableFxIconOverlayLayout.contentY + (t.fillY | 0),
      e,
      t.fillHeight,
    );
  }
  resolveAssets() {
    let isMetallic = VariableFxColorType.resolvePaintColor(
      this.context.config.color,
      this.context.config.extra,
    ).isMetallic;
    let BLOCK_BAR_ASSET_NAMES = BlockProgressBarRenderer.BLOCK_BAR_ASSET_NAMES;
    let layer = this.getLayer(BLOCK_BAR_ASSET_NAMES.darkening);
    let layer2 = this.getLayer(BLOCK_BAR_ASSET_NAMES.lighting);
    return {
      background: this.getLayer(BLOCK_BAR_ASSET_NAMES.background),
      bar: this.getLayer(BLOCK_BAR_ASSET_NAMES.bar),
      metallic: isMetallic ? this.getLayer(BLOCK_BAR_ASSET_NAMES.metallic) : null,
      splitters: this.getLayer(BLOCK_BAR_ASSET_NAMES.splitters),
      overlays: isMetallic
        ? [
            { blendMode: BlendMode.ADD, layer: layer2 },
            { blendMode: BlendMode.MULTIPLY, layer },
            { blendMode: BlendMode.ADD, layer: layer2 },
            { blendMode: BlendMode.MULTIPLY, layer },
          ]
        : [
            { blendMode: BlendMode.MULTIPLY, layer },
            { blendMode: BlendMode.ADD, layer: layer2 },
          ],
    };
  }
  getLayer(e) {
    let bitmapData = this.context.assetProvider?.getBitmapData(e);
    if (bitmapData == null) throw new Error("Missing Variable FX block progress bar layer '" + e + "'.");
    return bitmapData;
  }
  resolveIconOverlayLayout(e, variableFxConfiguredIcon) {
    return VariableFxConfiguredIcon.resolveBarIconOverlayLayout(
      e.width,
      e.height,
      variableFxConfiguredIcon,
      VariableFxConfiguredIcon.resolveAlignment(this.context),
    );
  }
  resolveLayout(e, map) {
    let r = BlockProgressBarRenderer.resolveBlockProgressBarBlockCount(e, map);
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
