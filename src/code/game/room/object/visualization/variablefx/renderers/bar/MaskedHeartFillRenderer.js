var MaskedHeartFillRenderer = class MaskedHeartFillRenderer extends BarVariableFxRendererBase {
  static {
    __name(this, "MaskedHeartFillRenderer");
  }
  static MASKED_HEART_ASSET_NAMES = {
    background: "variablefx_masked_heart_fill_background",
    bar: "variablefx_masked_heart_fill_bar",
    darkening: "variablefx_masked_heart_fill_darkening",
    darkeningMetallic: "variablefx_masked_heart_fill_darkening_metallic",
    endPointer: "variablefx_masked_heart_fill_end_pointer",
    lighting: "variablefx_masked_heart_fill_lighting",
    lightingMetallic: "variablefx_masked_heart_fill_lighting_metallic",
    mask: "variablefx_masked_heart_fill_mask",
    metallic: "variablefx_masked_heart_fill_metallic",
  };
  _prebake;
  constructor(variableFxRendererContext) {
    super(variableFxRendererContext);
    this._prebake = VariableFxConfigRendererPrebake.getOrCreate(variableFxRendererContext.config, () =>
      this.createPrebake(),
    );
  }
  get frameWidth() {
    return this._prebake.frameWidth;
  }
  get frameHeight() {
    return this._prebake.frameHeight;
  }
  get progressPixelWidth() {
    return this._prebake.progressPixelWidth;
  }
  createFrameBitmap(width, height) {
    return new BitmapData(width, height, true, 0);
  }
  renderFrame(time) {
    let bitmapData = this.mutableFrame.bitmapData;
    if (bitmapData != null) {
      bitmapData.lock();
      try {
        new VariableFxBitmapComposer(bitmapData).drawLayer(
          this._prebake.getOrCreateFrame(this.displayedFillArgb, this.calculateFilledPixelWidth()),
          0,
          0,
          BlendMode.NORMAL,
          255,
        );
      } finally {
        bitmapData.unlock();
      }
    }
  }
  createPrebake() {
    return new MaskedHeartFillFramePrebake(
      this.resolveAssets(
        VariableFxColorType.resolvePaintColor(this.context.config.color, this.context.config.extra).isMetallic,
      ),
    );
  }
  resolveAssets(isMetallic) {
    let MASKED_HEART_ASSET_NAMES = MaskedHeartFillRenderer.MASKED_HEART_ASSET_NAMES;
    let layer = this.getLayer(
      isMetallic ? MASKED_HEART_ASSET_NAMES.darkeningMetallic : MASKED_HEART_ASSET_NAMES.darkening,
    );
    let lightingLayer = this.getLayer(
      isMetallic ? MASKED_HEART_ASSET_NAMES.lightingMetallic : MASKED_HEART_ASSET_NAMES.lighting,
    );
    return {
      background: this.getLayer(MASKED_HEART_ASSET_NAMES.background),
      bar: this.getLayer(MASKED_HEART_ASSET_NAMES.bar),
      endPointer: this.getLayer(MASKED_HEART_ASSET_NAMES.endPointer),
      mask: this.getLayer(MASKED_HEART_ASSET_NAMES.mask),
      metallic: isMetallic ? this.getLayer(MASKED_HEART_ASSET_NAMES.metallic) : null,
      overlays: [
        { blendMode: BlendMode.MULTIPLY, layer },
        { blendMode: BlendMode.ADD, layer: lightingLayer },
      ],
    };
  }
  getLayer(assetName) {
    let bitmapData = this.context.assetProvider?.getBitmapData(assetName);
    if (bitmapData == null) throw new Error("Missing Variable FX masked heart fill layer '" + assetName + "'.");
    return bitmapData;
  }
};
