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
  constructor(e) {
    super(e);
    this._prebake = VariableFxConfigRendererPrebake.getOrCreate(e.config, () => this.createPrebake());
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
  createFrameBitmap(e, t) {
    return new BitmapData(e, t, true, 0);
  }
  renderFrame(e) {
    let t = this.mutableFrame.bitmapData;
    if (t != null) {
      t.lock();
      try {
        new VariableFxBitmapComposer(t).drawLayer(
          this._prebake.getOrCreateFrame(this.displayedFillArgb, this.calculateFilledPixelWidth()),
          0,
          0,
          BlendMode.NORMAL,
          255,
        );
      } finally {
        t.unlock();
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
  resolveAssets(e) {
    let t = MaskedHeartFillRenderer.MASKED_HEART_ASSET_NAMES;
    let r = this.getLayer(e ? t.darkeningMetallic : t.darkening);
    let a = this.getLayer(e ? t.lightingMetallic : t.lighting);
    return {
      background: this.getLayer(t.background),
      bar: this.getLayer(t.bar),
      endPointer: this.getLayer(t.endPointer),
      mask: this.getLayer(t.mask),
      metallic: e ? this.getLayer(t.metallic) : null,
      overlays: [
        { blendMode: BlendMode.MULTIPLY, layer: r },
        { blendMode: BlendMode.ADD, layer: a },
      ],
    };
  }
  getLayer(e) {
    let t = this.context.assetProvider?.getBitmapData(e);
    if (t == null) throw new Error("Missing Variable FX masked heart fill layer '" + e + "'.");
    return t;
  }
};
