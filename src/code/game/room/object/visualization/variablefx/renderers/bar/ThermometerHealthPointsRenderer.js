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
  createFrameBitmap(width, height) {
    return this.createTransparentBitmap(width, height);
  }
  renderFrame(time) {
    let bitmapData = this.mutableFrame.bitmapData;
    if (bitmapData != null) {
      bitmapData.lock();
      try {
        let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
        let filledPixelWidth = this.calculateFilledPixelWidth();
        variableFxBitmapComposer.drawLayer(this._backgroundPrebake, 0, 0, BlendMode.NORMAL, 255);
        if (filledPixelWidth > 0) {
          variableFxBitmapComposer.drawLayer(
            this._barPrebake,
            0,
            0,
            BlendMode.NORMAL,
            255,
            this.createFillClip(filledPixelWidth),
          );
        }
        variableFxBitmapComposer.drawLayer(this._darkeningPrebake, 0, 0, BlendMode.MULTIPLY, 255);
        variableFxBitmapComposer.drawLayer(this._splittersPrebake, 0, 0, BlendMode.NORMAL, 255);
      } finally {
        bitmapData.unlock();
      }
    }
  }
  static resolveThermometerHealthPointsFrameWidth(width, map = null) {
    return this.resolveThermometerHealthPointsSegmentCount(width, map) * this.SEGMENT_WIDTH + this.FILL_X * 2 + 1;
  }
  static resolveThermometerHealthPointsSegmentCount(width, map = null) {
    return VariableFxSegmentedProgress.resolveSegmentCount(
      width,
      map,
      this.resolveDefaultThermometerHealthPointsSegmentCount,
    );
  }
  static resolveDefaultThermometerHealthPointsSegmentCount(width) {
    switch (width) {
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
    let assets = this.resolveAssets();
    let layout = this.resolveLayout(
      variableFxRendererContext.config.width,
      variableFxRendererContext.config.extra,
      assets.background,
    );
    let transparentBitmap = this.createTransparentBitmap(layout.width, layout.height);
    let transparentBitmap2 = this.createTransparentBitmap(layout.width, layout.height);
    let transparentBitmap3 = this.createTransparentBitmap(layout.width, layout.height);
    let splittersPrebake = this.createTransparentBitmap(layout.width, layout.height);
    this.prebakeBackground(transparentBitmap, assets, layout);
    this.prebakeBar(transparentBitmap2, assets, layout);
    this.prebakeDarkening(transparentBitmap3, assets, layout);
    this.prebakeSplitters(splittersPrebake, assets, layout);
    return new VariableFxGenericRendererPrebake(
      {
        backgroundPrebake: transparentBitmap,
        barPrebake: transparentBitmap2,
        darkeningPrebake: transparentBitmap3,
        layout,
        splittersPrebake,
      },
      () => {
        transparentBitmap.dispose();
        transparentBitmap2.dispose();
        transparentBitmap3.dispose();
        splittersPrebake.dispose();
      },
    );
  }
  prebakeBackground(bitmapData, assets, layout) {
    bitmapData.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
      variableFxBitmapComposer.clear(0);
      variableFxBitmapComposer.drawThreeSlice(
        assets.background,
        VariableFxBarSliceUtils.resolveBackgroundSliceLeftWidth(layout),
        VariableFxBarSliceUtils.resolveBackgroundSliceRightWidth(layout),
        layout.width,
        0,
        0,
        BlendMode.NORMAL,
        255,
      );
    } finally {
      bitmapData.unlock();
    }
  }
  prebakeBar(bitmapData, assets, layout) {
    bitmapData.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
      variableFxBitmapComposer.clear(0);
      this.drawFill(variableFxBitmapComposer, assets.fill, layout.fillWidth, layout);
      this.drawLighting(variableFxBitmapComposer, assets.lighting, layout.fillWidth, layout);
    } finally {
      bitmapData.unlock();
    }
  }
  prebakeDarkening(bitmapData, assets, layout) {
    bitmapData.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
      variableFxBitmapComposer.clear(0);
      this.drawFullTrackLayer(variableFxBitmapComposer, assets.darkening, BlendMode.NORMAL, layout);
    } finally {
      bitmapData.unlock();
    }
  }
  prebakeSplitters(bitmapData, assets, layout) {
    bitmapData.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
      variableFxBitmapComposer.clear(0);
      this.drawTopPixels(variableFxBitmapComposer, assets.top, layout);
      this.drawSplitters(variableFxBitmapComposer, assets.splitters, layout);
    } finally {
      bitmapData.unlock();
    }
  }
  drawFill(variableFxBitmapComposer, bitmapData, fillWidth, layout) {
    if (!(fillWidth <= 0 || bitmapData.width <= 0 || bitmapData.height <= 0)) {
      variableFxBitmapComposer.drawTiledChunk(
        bitmapData,
        new VariableFxClipRect(0, 0, 1, 1),
        layout.fillX,
        layout.fillY,
        fillWidth,
        layout.fillHeight,
        BlendMode.NORMAL,
        255,
      );
    }
  }
  drawFullTrackLayer(variableFxBitmapComposer, bitmapData, blendMode, layout) {
    variableFxBitmapComposer.drawThreeSlice(
      bitmapData,
      ThermometerHealthPointsRenderer.DARKENING_SLICE_WIDTH,
      ThermometerHealthPointsRenderer.DARKENING_SLICE_WIDTH,
      layout.fillWidth,
      layout.fillX,
      layout.fillY,
      blendMode,
      255,
    );
  }
  drawLighting(variableFxBitmapComposer, bitmapData, fillWidth, layout) {
    let lightingWidth = Math.min(
      fillWidth - ThermometerHealthPointsRenderer.LIGHTING_INSET_X,
      (layout.fillWidth | 0) - ThermometerHealthPointsRenderer.LIGHTING_INSET_X * 2,
    );
    if (!(
      lightingWidth <= 0 ||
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
        (layout.fillX | 0) + ThermometerHealthPointsRenderer.LIGHTING_INSET_X,
        ThermometerHealthPointsRenderer.LIGHTING_Y,
        lightingWidth,
        1,
        BlendMode.ADD,
        255,
      );
    }
  }
  drawTopPixels(variableFxBitmapComposer, bitmapData, layout) {
    let sourceLeftX = Math.min(ThermometerHealthPointsRenderer.FILL_X, bitmapData.width - 1);
    let sourceRightX = Math.max(0, bitmapData.width - ThermometerHealthPointsRenderer.FILL_X - 1);
    let sourceTopY = Math.min(ThermometerHealthPointsRenderer.FILL_Y, bitmapData.height - 1);
    let sourceBottomY = Math.max(0, bitmapData.height - ThermometerHealthPointsRenderer.FILL_Y - 1);
    let targetLeftX = layout.fillX | 0;
    let targetRightX = (layout.width | 0) - (layout.fillX | 0) - 1;
    let targetTopY = layout.fillY | 0;
    let targetBottomY = (layout.fillY | 0) + (layout.fillHeight | 0) - 1;
    this.drawSingleSourcePixel(variableFxBitmapComposer, bitmapData, sourceLeftX, sourceTopY, targetLeftX, targetTopY);
    this.drawSingleSourcePixel(
      variableFxBitmapComposer,
      bitmapData,
      sourceLeftX,
      sourceBottomY,
      targetLeftX,
      targetBottomY,
    );
    this.drawSingleSourcePixel(
      variableFxBitmapComposer,
      bitmapData,
      sourceRightX,
      sourceTopY,
      targetRightX,
      targetTopY,
    );
    this.drawSingleSourcePixel(
      variableFxBitmapComposer,
      bitmapData,
      sourceRightX,
      sourceBottomY,
      targetRightX,
      targetBottomY,
    );
  }
  drawSingleSourcePixel(variableFxBitmapComposer, bitmapData, sourceX, sourceY, targetX, targetY) {
    variableFxBitmapComposer.drawTiledChunk(
      bitmapData,
      new VariableFxClipRect(sourceX, sourceY, 1, 1),
      targetX,
      targetY,
      1,
      1,
      BlendMode.NORMAL,
      255,
    );
  }
  drawSplitters(variableFxBitmapComposer, bitmapData, layout) {
    let sourceHeight = Math.min(
      layout.fillHeight | 0,
      bitmapData.height - ThermometerHealthPointsRenderer.SPLITTER_SOURCE_Y,
    );
    let sourceWidth = Math.min(
      ThermometerHealthPointsRenderer.SPLITTER_WIDTH,
      bitmapData.width - ThermometerHealthPointsRenderer.SPLITTER_SOURCE_X,
    );
    let fillClip = this.createFillClip(layout.fillWidth, layout);
    if (!(sourceWidth <= 0 || sourceHeight <= 0))
      for (
        let i = ThermometerHealthPointsRenderer.SEGMENT_WIDTH;
        i <= (layout.fillWidth | 0) - ThermometerHealthPointsRenderer.SEGMENT_WIDTH - 1;
        i += ThermometerHealthPointsRenderer.SEGMENT_WIDTH
      )
        variableFxBitmapComposer.drawTiledChunk(
          bitmapData,
          new VariableFxClipRect(
            ThermometerHealthPointsRenderer.SPLITTER_SOURCE_X,
            ThermometerHealthPointsRenderer.SPLITTER_SOURCE_Y,
            sourceWidth,
            sourceHeight,
          ),
          (layout.fillX | 0) + i,
          layout.fillY,
          sourceWidth,
          layout.fillHeight,
          BlendMode.NORMAL,
          255,
          fillClip,
        );
  }
  createFillClip(fillWidth, layout = this._layout) {
    return new VariableFxClipRect(layout.fillX, layout.fillY, fillWidth, layout.fillHeight);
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
  getLayer(assetName) {
    let bitmapData = this.context.assetProvider?.getBitmapData(assetName);
    if (bitmapData == null) throw new Error("Missing Variable FX thermometer health points layer '" + assetName + "'.");
    return bitmapData;
  }
  resolveLayout(width, map, bitmapData) {
    let frameWidth = ThermometerHealthPointsRenderer.resolveThermometerHealthPointsFrameWidth(width, map);
    return {
      fillHeight: Math.max(1, bitmapData.height - ThermometerHealthPointsRenderer.FILL_Y * 2),
      fillWidth: Math.max(0, frameWidth - ThermometerHealthPointsRenderer.FILL_X * 2),
      fillX: ThermometerHealthPointsRenderer.FILL_X,
      fillY: ThermometerHealthPointsRenderer.FILL_Y,
      height: bitmapData.height,
      sliceLeftWidth: ThermometerHealthPointsRenderer.FRAME_SLICE_WIDTH,
      sliceRightWidth: ThermometerHealthPointsRenderer.FRAME_SLICE_WIDTH,
      width: frameWidth,
    };
  }
  createTransparentBitmap(width, height) {
    return new BitmapData(width, height, true, 0);
  }
};
