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
            this.createFillClip(a),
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
  static resolveArrowProgressBarArrowCount(e, map) {
    return VariableFxSegmentedProgress.resolveSegmentCount(e, map, this.resolveDefaultArrowProgressBarArrowCount);
  }
  static resolveArrowProgressBarFrameWidth(e, map) {
    return this.FRAME_SIDE_WIDTH * 2 + this.resolveArrowProgressBarArrowCount(e, map) * this.ARROW_WIDTH;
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
  createPrebake(variableFxRendererContext) {
    let t = this.resolveLayout(variableFxRendererContext.config.width, variableFxRendererContext.config.extra);
    let r = this.resolveAssets();
    let a = VariableFxConfiguredIcon.resolve(variableFxRendererContext);
    let s = this.resolveIconOverlayLayout(t, a);
    let o = VariableFxColorType.resolvePaintColor(
      variableFxRendererContext.config.color,
      variableFxRendererContext.config.extra,
    );
    let d = this.resolveOverlays(r, o.isMetallic);
    let transparentBitmap = this.createTransparentBitmap(s.frameWidth, s.frameHeight);
    let transparentBitmap2 = this.createTransparentBitmap(s.frameWidth, s.frameHeight);
    let l = VariableFxColorType.isDynamicPaintColor(variableFxRendererContext.config.color)
      ? null
      : this.createTransparentBitmap(s.frameWidth, s.frameHeight);
    this.prebakeBackground(transparentBitmap, r, t, s);
    this.prebakeForeground(transparentBitmap2, r, t, s, a);
    if (l != null) {
      this.drawBarBitmap(l, (4278190080 | o.rgb) >>> 0, r, d, t, s);
    }
    return new VariableFxGenericRendererPrebake(
      {
        assets: r,
        backgroundPrebake: transparentBitmap,
        barPrebake: l,
        foregroundPrebake: transparentBitmap2,
        iconLayout: s,
        layout: t,
        overlays: d,
      },
      () => {
        transparentBitmap.dispose();
        transparentBitmap2.dispose();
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
  prebakeForeground(bitmapData, t, r, variableFxIconOverlayLayout, variableFxConfiguredIcon) {
    let fillClip = this.createFillClip(r.fillWidth, r, variableFxIconOverlayLayout);
    bitmapData.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
      variableFxBitmapComposer.clear(0);
      variableFxBitmapComposer.drawLayer(
        t.splitterLeft,
        variableFxIconOverlayLayout.contentX + (r.fillX | 0),
        variableFxIconOverlayLayout.contentY + (r.fillY | 0),
        BlendMode.NORMAL,
        255,
        fillClip,
      );
      for (
        let i = ArrowProgressBarRenderer.FIRST_SPLITTER_X;
        i < (r.fillWidth | 0);
        i += ArrowProgressBarRenderer.ARROW_WIDTH
      )
        variableFxBitmapComposer.drawLayer(
          t.splitter,
          variableFxIconOverlayLayout.contentX + (r.fillX | 0) + i,
          variableFxIconOverlayLayout.contentY + (r.fillY | 0),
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
  drawBarBitmap(bitmapData, t, r, a, s, variableFxIconOverlayLayout) {
    let barChunkBitmap = this.createBarChunkBitmap(t, r, a);
    let fillClip = this.createFillClip(s.fillWidth, s, variableFxIconOverlayLayout);
    bitmapData.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
      variableFxBitmapComposer.clear(0);
      for (let i = 0; i < (s.fillWidth | 0); i += ArrowProgressBarRenderer.ARROW_WIDTH)
        variableFxBitmapComposer.drawLayer(
          barChunkBitmap,
          variableFxIconOverlayLayout.contentX + (s.fillX | 0) + i,
          variableFxIconOverlayLayout.contentY + (s.fillY | 0),
          BlendMode.NORMAL,
          255,
          fillClip,
        );
    } finally {
      bitmapData.unlock();
      barChunkBitmap.dispose();
    }
  }
  createBarChunkBitmap(e, t, r) {
    let transparentBitmap = this.createTransparentBitmap(
      ArrowProgressBarRenderer.BAR_CHUNK_WIDTH,
      ArrowProgressBarRenderer.FILL_HEIGHT,
    );
    transparentBitmap.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(transparentBitmap);
      variableFxBitmapComposer.clear(0);
      variableFxBitmapComposer.drawTintedLayer(t.barChunk, 0, 0, e, BlendMode.NORMAL, 255);
      if (t.metallic != null) {
        variableFxBitmapComposer.drawLayer(t.metallic, 0, 0, BlendMode.ADD, 255);
      }
      for (let o of r) variableFxBitmapComposer.drawLayer(o.layer, 0, 0, o.blendMode, 255);
    } finally {
      transparentBitmap.unlock();
    }
    return transparentBitmap;
  }
  createFillClip(e = -1, t = this._layout, variableFxIconOverlayLayout = this._iconLayout) {
    return new VariableFxClipRect(
      variableFxIconOverlayLayout.contentX + (t.fillX | 0),
      variableFxIconOverlayLayout.contentY + (t.fillY | 0),
      e < 0 ? t.fillWidth | 0 : e,
      t.fillHeight,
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
    let bitmapData = this.context.assetProvider?.getBitmapData(e);
    if (bitmapData == null) throw new Error("Missing Variable FX arrow progress bar layer '" + e + "'.");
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
    let r = ArrowProgressBarRenderer.resolveArrowProgressBarArrowCount(e, map);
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
