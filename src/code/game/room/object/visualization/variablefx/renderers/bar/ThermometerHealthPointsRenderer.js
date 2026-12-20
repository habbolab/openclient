var ThermometerHealthPointsRenderer = class ThermometerHealthPointsRenderer extends BarVariableFxRendererBase {
  static {
    __name(this, "ThermometerHealthPointsRenderer");
  }
  static THERMOMETER_ASSET_NAMES = {
    background: "variablefx_thermometer_health_points_background",
    darkening: "variablefx_thermometer_health_points_darkening",
    fill: "variablefx_thermometer_health_points_fill",
    lighting: "variablefx_thermometer_health_points_lighting",
    splitters: "variablefx_thermometer_health_points_splitters",
    top: "variablefx_thermometer_health_points_top",
  };
  static FRAME_SLICE_WIDTH = 3;
  static DARKENING_SLICE_WIDTH = 4;
  static FILL_X = 2;
  static FILL_Y = 2;
  static LIGHTING_INSET_X = 3;
  static LIGHTING_Y = ThermometerHealthPointsRenderer.FILL_Y + 1;
  static LIGHTING_SOURCE_X = ThermometerHealthPointsRenderer.LIGHTING_INSET_X;
  static LIGHTING_SOURCE_Y = ThermometerHealthPointsRenderer.LIGHTING_Y - ThermometerHealthPointsRenderer.FILL_Y;
  static LIGHTING_SOURCE_WIDTH = 1;
  static LIGHTING_SOURCE_HEIGHT = 1;
  static SEGMENT_WIDTH = 5;
  static SPLITTER_WIDTH = 2;
  static SPLITTER_SOURCE_X = 0;
  static SPLITTER_SOURCE_Y = ThermometerHealthPointsRenderer.FILL_Y;
  _backgroundPrebake;
  _barPrebake;
  _darkeningPrebake;
  _layout;
  _splittersPrebake;
  constructor(variableFxRendererContext) {
    super(variableFxRendererContext);
    let data = VariableFxConfigRendererPrebake.getOrCreate(variableFxRendererContext.config, () =>
      this.createPrebake(variableFxRendererContext),
    ).data;
    this._backgroundPrebake = data.backgroundPrebake;
    this._barPrebake = data.barPrebake;
    this._darkeningPrebake = data.darkeningPrebake;
    this._layout = data.layout;
    this._splittersPrebake = data.splittersPrebake;
  }
  get frameWidth() {
    return this._layout.width | 0;
  }
  get frameHeight() {
    return this._layout.height | 0;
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
          variableFxBitmapComposer.drawLayer(this._barPrebake, 0, 0, BlendMode.NORMAL, 255, this.createFillClip(a));
        }
        variableFxBitmapComposer.drawLayer(this._darkeningPrebake, 0, 0, BlendMode.MULTIPLY, 255);
        variableFxBitmapComposer.drawLayer(this._splittersPrebake, 0, 0, BlendMode.NORMAL, 255);
      } finally {
        bitmapData.unlock();
      }
    }
  }
  static resolveThermometerHealthPointsFrameWidth(e, map = null) {
    return this.resolveThermometerHealthPointsSegmentCount(e, map) * this.SEGMENT_WIDTH + this.FILL_X * 2 + 1;
  }
  static resolveThermometerHealthPointsSegmentCount(e, map = null) {
    return VariableFxSegmentedProgress.resolveSegmentCount(
      e,
      map,
      this.resolveDefaultThermometerHealthPointsSegmentCount,
    );
  }
  static resolveDefaultThermometerHealthPointsSegmentCount(e) {
    switch (e) {
      case VariableFxWidth.EXTRA_SMALL:
        return 4;
      case VariableFxWidth.SMALL:
        return 6;
      case VariableFxWidth.LARGE:
        return 12;
      case VariableFxWidth.EXTRA_LARGE:
        return 15;
      default:
        return 9;
    }
  }
  createPrebake(variableFxRendererContext) {
    let t = this.resolveAssets();
    let r = this.resolveLayout(
      variableFxRendererContext.config.width,
      variableFxRendererContext.config.extra,
      t.background,
    );
    let transparentBitmap = this.createTransparentBitmap(r.width, r.height);
    let transparentBitmap2 = this.createTransparentBitmap(r.width, r.height);
    let transparentBitmap3 = this.createTransparentBitmap(r.width, r.height);
    let d = this.createTransparentBitmap(r.width, r.height);
    this.prebakeBackground(transparentBitmap, t, r);
    this.prebakeBar(transparentBitmap2, t, r);
    this.prebakeDarkening(transparentBitmap3, t, r);
    this.prebakeSplitters(d, t, r);
    return new VariableFxGenericRendererPrebake(
      {
        backgroundPrebake: transparentBitmap,
        barPrebake: transparentBitmap2,
        darkeningPrebake: transparentBitmap3,
        layout: r,
        splittersPrebake: d,
      },
      () => {
        transparentBitmap.dispose();
        transparentBitmap2.dispose();
        transparentBitmap3.dispose();
        d.dispose();
      },
    );
  }
  prebakeBackground(bitmapData, t, r) {
    bitmapData.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
      variableFxBitmapComposer.clear(0);
      variableFxBitmapComposer.drawThreeSlice(
        t.background,
        VariableFxBarSliceUtils.resolveBackgroundSliceLeftWidth(r),
        VariableFxBarSliceUtils.resolveBackgroundSliceRightWidth(r),
        r.width,
        0,
        0,
        BlendMode.NORMAL,
        255,
      );
    } finally {
      bitmapData.unlock();
    }
  }
  prebakeBar(bitmapData, t, r) {
    bitmapData.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
      variableFxBitmapComposer.clear(0);
      this.drawFill(variableFxBitmapComposer, t.fill, r.fillWidth, r);
      this.drawLighting(variableFxBitmapComposer, t.lighting, r.fillWidth, r);
    } finally {
      bitmapData.unlock();
    }
  }
  prebakeDarkening(bitmapData, t, r) {
    bitmapData.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
      variableFxBitmapComposer.clear(0);
      this.drawFullTrackLayer(variableFxBitmapComposer, t.darkening, BlendMode.NORMAL, r);
    } finally {
      bitmapData.unlock();
    }
  }
  prebakeSplitters(bitmapData, t, r) {
    bitmapData.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
      variableFxBitmapComposer.clear(0);
      this.drawTopPixels(variableFxBitmapComposer, t.top, r);
      this.drawSplitters(variableFxBitmapComposer, t.splitters, r);
    } finally {
      bitmapData.unlock();
    }
  }
  drawFill(variableFxBitmapComposer, bitmapData, r, a) {
    if (!(r <= 0 || bitmapData.width <= 0 || bitmapData.height <= 0)) {
      variableFxBitmapComposer.drawTiledChunk(
        bitmapData,
        new VariableFxClipRect(0, 0, 1, 1),
        a.fillX,
        a.fillY,
        r,
        a.fillHeight,
        BlendMode.NORMAL,
        255,
      );
    }
  }
  drawFullTrackLayer(variableFxBitmapComposer, bitmapData, r, a) {
    variableFxBitmapComposer.drawThreeSlice(
      bitmapData,
      ThermometerHealthPointsRenderer.DARKENING_SLICE_WIDTH,
      ThermometerHealthPointsRenderer.DARKENING_SLICE_WIDTH,
      a.fillWidth,
      a.fillX,
      a.fillY,
      r,
      255,
    );
  }
  drawLighting(variableFxBitmapComposer, bitmapData, r, a) {
    let s = Math.min(
      r - ThermometerHealthPointsRenderer.LIGHTING_INSET_X,
      (a.fillWidth | 0) - ThermometerHealthPointsRenderer.LIGHTING_INSET_X * 2,
    );
    if (!(
      s <= 0 ||
      bitmapData.width <
        ThermometerHealthPointsRenderer.LIGHTING_SOURCE_X + ThermometerHealthPointsRenderer.LIGHTING_SOURCE_WIDTH ||
      bitmapData.height <
        ThermometerHealthPointsRenderer.LIGHTING_SOURCE_Y + ThermometerHealthPointsRenderer.LIGHTING_SOURCE_HEIGHT
    )) {
      variableFxBitmapComposer.drawTiledChunk(
        bitmapData,
        new VariableFxClipRect(
          ThermometerHealthPointsRenderer.LIGHTING_SOURCE_X,
          ThermometerHealthPointsRenderer.LIGHTING_SOURCE_Y,
          ThermometerHealthPointsRenderer.LIGHTING_SOURCE_WIDTH,
          ThermometerHealthPointsRenderer.LIGHTING_SOURCE_HEIGHT,
        ),
        (a.fillX | 0) + ThermometerHealthPointsRenderer.LIGHTING_INSET_X,
        ThermometerHealthPointsRenderer.LIGHTING_Y,
        s,
        1,
        BlendMode.ADD,
        255,
      );
    }
  }
  drawTopPixels(variableFxBitmapComposer, bitmapData, r) {
    let a = Math.min(ThermometerHealthPointsRenderer.FILL_X, bitmapData.width - 1);
    let s = Math.max(0, bitmapData.width - ThermometerHealthPointsRenderer.FILL_X - 1);
    let o = Math.min(ThermometerHealthPointsRenderer.FILL_Y, bitmapData.height - 1);
    let d = Math.max(0, bitmapData.height - ThermometerHealthPointsRenderer.FILL_Y - 1);
    let c = r.fillX | 0;
    let f = (r.width | 0) - (r.fillX | 0) - 1;
    let l = r.fillY | 0;
    let b = (r.fillY | 0) + (r.fillHeight | 0) - 1;
    this.drawSingleSourcePixel(variableFxBitmapComposer, bitmapData, a, o, c, l);
    this.drawSingleSourcePixel(variableFxBitmapComposer, bitmapData, a, d, c, b);
    this.drawSingleSourcePixel(variableFxBitmapComposer, bitmapData, s, o, f, l);
    this.drawSingleSourcePixel(variableFxBitmapComposer, bitmapData, s, d, f, b);
  }
  drawSingleSourcePixel(variableFxBitmapComposer, bitmapData, r, a, s, o) {
    variableFxBitmapComposer.drawTiledChunk(
      bitmapData,
      new VariableFxClipRect(r, a, 1, 1),
      s,
      o,
      1,
      1,
      BlendMode.NORMAL,
      255,
    );
  }
  drawSplitters(variableFxBitmapComposer, bitmapData, r) {
    let a = Math.min(r.fillHeight | 0, bitmapData.height - ThermometerHealthPointsRenderer.SPLITTER_SOURCE_Y);
    let s = Math.min(
      ThermometerHealthPointsRenderer.SPLITTER_WIDTH,
      bitmapData.width - ThermometerHealthPointsRenderer.SPLITTER_SOURCE_X,
    );
    let fillClip = this.createFillClip(r.fillWidth, r);
    if (!(s <= 0 || a <= 0))
      for (
        let i = ThermometerHealthPointsRenderer.SEGMENT_WIDTH;
        i <= (r.fillWidth | 0) - ThermometerHealthPointsRenderer.SEGMENT_WIDTH - 1;
        i += ThermometerHealthPointsRenderer.SEGMENT_WIDTH
      )
        variableFxBitmapComposer.drawTiledChunk(
          bitmapData,
          new VariableFxClipRect(
            ThermometerHealthPointsRenderer.SPLITTER_SOURCE_X,
            ThermometerHealthPointsRenderer.SPLITTER_SOURCE_Y,
            s,
            a,
          ),
          (r.fillX | 0) + i,
          r.fillY,
          s,
          r.fillHeight,
          BlendMode.NORMAL,
          255,
          fillClip,
        );
  }
  createFillClip(e, t = this._layout) {
    return new VariableFxClipRect(t.fillX, t.fillY, e, t.fillHeight);
  }
  resolveAssets() {
    let THERMOMETER_ASSET_NAMES = ThermometerHealthPointsRenderer.THERMOMETER_ASSET_NAMES;
    return {
      background: this.getLayer(THERMOMETER_ASSET_NAMES.background),
      darkening: this.getLayer(THERMOMETER_ASSET_NAMES.darkening),
      fill: this.getLayer(THERMOMETER_ASSET_NAMES.fill),
      lighting: this.getLayer(THERMOMETER_ASSET_NAMES.lighting),
      splitters: this.getLayer(THERMOMETER_ASSET_NAMES.splitters),
      top: this.getLayer(THERMOMETER_ASSET_NAMES.top),
    };
  }
  getLayer(e) {
    let bitmapData = this.context.assetProvider?.getBitmapData(e);
    if (bitmapData == null) throw new Error("Missing Variable FX thermometer health points layer '" + e + "'.");
    return bitmapData;
  }
  resolveLayout(e, map, bitmapData) {
    let a = ThermometerHealthPointsRenderer.resolveThermometerHealthPointsFrameWidth(e, map);
    return {
      fillHeight: Math.max(1, bitmapData.height - ThermometerHealthPointsRenderer.FILL_Y * 2),
      fillWidth: Math.max(0, a - ThermometerHealthPointsRenderer.FILL_X * 2),
      fillX: ThermometerHealthPointsRenderer.FILL_X,
      fillY: ThermometerHealthPointsRenderer.FILL_Y,
      height: bitmapData.height,
      sliceLeftWidth: ThermometerHealthPointsRenderer.FRAME_SLICE_WIDTH,
      sliceRightWidth: ThermometerHealthPointsRenderer.FRAME_SLICE_WIDTH,
      width: a,
    };
  }
  createTransparentBitmap(e, t) {
    return new BitmapData(e, t, true, 0);
  }
};
