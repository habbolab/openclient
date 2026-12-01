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
  constructor(e) {
    super(e);
    let t = VariableFxConfigRendererPrebake.getOrCreate(e.config, () => this.createPrebake(e)).data;
    this._backgroundPrebake = t.backgroundPrebake;
    this._barPrebake = t.barPrebake;
    this._darkeningPrebake = t.darkeningPrebake;
    this._layout = t.layout;
    this._splittersPrebake = t.splittersPrebake;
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
    let t = this.mutableFrame.bitmapData;
    if (t != null) {
      t.lock();
      try {
        let r = new VariableFxBitmapComposer(t);
        let a = this.calculateFilledPixelWidth();
        r.drawLayer(this._backgroundPrebake, 0, 0, BlendMode.NORMAL, 255);
        if (a > 0) {
          r.drawLayer(this._barPrebake, 0, 0, BlendMode.NORMAL, 255, this.createFillClip(a));
        }
        r.drawLayer(this._darkeningPrebake, 0, 0, BlendMode.MULTIPLY, 255);
        r.drawLayer(this._splittersPrebake, 0, 0, BlendMode.NORMAL, 255);
      } finally {
        t.unlock();
      }
    }
  }
  static resolveThermometerHealthPointsFrameWidth(e, t = null) {
    return this.resolveThermometerHealthPointsSegmentCount(e, t) * this.SEGMENT_WIDTH + this.FILL_X * 2 + 1;
  }
  static resolveThermometerHealthPointsSegmentCount(e, t = null) {
    return VariableFxSegmentedProgress.resolveSegmentCount(
      e,
      t,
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
  createPrebake(e) {
    let t = this.resolveAssets();
    let r = this.resolveLayout(e.config.width, e.config.extra, t.background);
    let a = this.createTransparentBitmap(r.width, r.height);
    let s = this.createTransparentBitmap(r.width, r.height);
    let o = this.createTransparentBitmap(r.width, r.height);
    let d = this.createTransparentBitmap(r.width, r.height);
    this.prebakeBackground(a, t, r);
    this.prebakeBar(s, t, r);
    this.prebakeDarkening(o, t, r);
    this.prebakeSplitters(d, t, r);
    return new VariableFxGenericRendererPrebake(
      { backgroundPrebake: a, barPrebake: s, darkeningPrebake: o, layout: r, splittersPrebake: d },
      () => {
        a.dispose();
        s.dispose();
        o.dispose();
        d.dispose();
      },
    );
  }
  prebakeBackground(e, t, r) {
    e.lock();
    try {
      let a = new VariableFxBitmapComposer(e);
      a.clear(0);
      a.drawThreeSlice(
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
      e.unlock();
    }
  }
  prebakeBar(e, t, r) {
    e.lock();
    try {
      let a = new VariableFxBitmapComposer(e);
      a.clear(0);
      this.drawFill(a, t.fill, r.fillWidth, r);
      this.drawLighting(a, t.lighting, r.fillWidth, r);
    } finally {
      e.unlock();
    }
  }
  prebakeDarkening(e, t, r) {
    e.lock();
    try {
      let a = new VariableFxBitmapComposer(e);
      a.clear(0);
      this.drawFullTrackLayer(a, t.darkening, BlendMode.NORMAL, r);
    } finally {
      e.unlock();
    }
  }
  prebakeSplitters(e, t, r) {
    e.lock();
    try {
      let a = new VariableFxBitmapComposer(e);
      a.clear(0);
      this.drawTopPixels(a, t.top, r);
      this.drawSplitters(a, t.splitters, r);
    } finally {
      e.unlock();
    }
  }
  drawFill(e, t, r, a) {
    if (!(r <= 0 || t.width <= 0 || t.height <= 0)) {
      e.drawTiledChunk(t, new VariableFxClipRect(0, 0, 1, 1), a.fillX, a.fillY, r, a.fillHeight, BlendMode.NORMAL, 255);
    }
  }
  drawFullTrackLayer(e, t, r, a) {
    e.drawThreeSlice(
      t,
      ThermometerHealthPointsRenderer.DARKENING_SLICE_WIDTH,
      ThermometerHealthPointsRenderer.DARKENING_SLICE_WIDTH,
      a.fillWidth,
      a.fillX,
      a.fillY,
      r,
      255,
    );
  }
  drawLighting(e, t, r, a) {
    let s = Math.min(
      r - ThermometerHealthPointsRenderer.LIGHTING_INSET_X,
      (a.fillWidth | 0) - ThermometerHealthPointsRenderer.LIGHTING_INSET_X * 2,
    );
    if (!(
      s <= 0 ||
      t.width <
        ThermometerHealthPointsRenderer.LIGHTING_SOURCE_X + ThermometerHealthPointsRenderer.LIGHTING_SOURCE_WIDTH ||
      t.height <
        ThermometerHealthPointsRenderer.LIGHTING_SOURCE_Y + ThermometerHealthPointsRenderer.LIGHTING_SOURCE_HEIGHT
    )) {
      e.drawTiledChunk(
        t,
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
  drawTopPixels(e, t, r) {
    let a = Math.min(ThermometerHealthPointsRenderer.FILL_X, t.width - 1);
    let s = Math.max(0, t.width - ThermometerHealthPointsRenderer.FILL_X - 1);
    let o = Math.min(ThermometerHealthPointsRenderer.FILL_Y, t.height - 1);
    let d = Math.max(0, t.height - ThermometerHealthPointsRenderer.FILL_Y - 1);
    let c = r.fillX | 0;
    let f = (r.width | 0) - (r.fillX | 0) - 1;
    let l = r.fillY | 0;
    let b = (r.fillY | 0) + (r.fillHeight | 0) - 1;
    this.drawSingleSourcePixel(e, t, a, o, c, l);
    this.drawSingleSourcePixel(e, t, a, d, c, b);
    this.drawSingleSourcePixel(e, t, s, o, f, l);
    this.drawSingleSourcePixel(e, t, s, d, f, b);
  }
  drawSingleSourcePixel(e, t, r, a, s, o) {
    e.drawTiledChunk(t, new VariableFxClipRect(r, a, 1, 1), s, o, 1, 1, BlendMode.NORMAL, 255);
  }
  drawSplitters(e, t, r) {
    let a = Math.min(r.fillHeight | 0, t.height - ThermometerHealthPointsRenderer.SPLITTER_SOURCE_Y);
    let s = Math.min(
      ThermometerHealthPointsRenderer.SPLITTER_WIDTH,
      t.width - ThermometerHealthPointsRenderer.SPLITTER_SOURCE_X,
    );
    let o = this.createFillClip(r.fillWidth, r);
    if (!(s <= 0 || a <= 0))
      for (
        let d = ThermometerHealthPointsRenderer.SEGMENT_WIDTH;
        d <= (r.fillWidth | 0) - ThermometerHealthPointsRenderer.SEGMENT_WIDTH - 1;
        d += ThermometerHealthPointsRenderer.SEGMENT_WIDTH
      )
        e.drawTiledChunk(
          t,
          new VariableFxClipRect(
            ThermometerHealthPointsRenderer.SPLITTER_SOURCE_X,
            ThermometerHealthPointsRenderer.SPLITTER_SOURCE_Y,
            s,
            a,
          ),
          (r.fillX | 0) + d,
          r.fillY,
          s,
          r.fillHeight,
          BlendMode.NORMAL,
          255,
          o,
        );
  }
  createFillClip(e, t = this._layout) {
    return new VariableFxClipRect(t.fillX, t.fillY, e, t.fillHeight);
  }
  resolveAssets() {
    let e = ThermometerHealthPointsRenderer.THERMOMETER_ASSET_NAMES;
    return {
      background: this.getLayer(e.background),
      darkening: this.getLayer(e.darkening),
      fill: this.getLayer(e.fill),
      lighting: this.getLayer(e.lighting),
      splitters: this.getLayer(e.splitters),
      top: this.getLayer(e.top),
    };
  }
  getLayer(e) {
    let t = this.context.assetProvider?.getBitmapData(e);
    if (t == null) throw new Error("Missing Variable FX thermometer health points layer '" + e + "'.");
    return t;
  }
  resolveLayout(e, t, r) {
    let a = ThermometerHealthPointsRenderer.resolveThermometerHealthPointsFrameWidth(e, t);
    return {
      fillHeight: Math.max(1, r.height - ThermometerHealthPointsRenderer.FILL_Y * 2),
      fillWidth: Math.max(0, a - ThermometerHealthPointsRenderer.FILL_X * 2),
      fillX: ThermometerHealthPointsRenderer.FILL_X,
      fillY: ThermometerHealthPointsRenderer.FILL_Y,
      height: r.height,
      sliceLeftWidth: ThermometerHealthPointsRenderer.FRAME_SLICE_WIDTH,
      sliceRightWidth: ThermometerHealthPointsRenderer.FRAME_SLICE_WIDTH,
      width: a,
    };
  }
  createTransparentBitmap(e, t) {
    return new BitmapData(e, t, true, 0);
  }
};
