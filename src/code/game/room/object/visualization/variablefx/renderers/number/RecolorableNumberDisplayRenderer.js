var RecolorableNumberDisplayRenderer = class RecolorableNumberDisplayRenderer extends NumberDisplayRendererBase {
  static {
    __name(this, "RecolorableNumberDisplayRenderer");
  }
  _paintRgb;
  _lastRenderedPaintRgb = null;
  _prebake;
  constructor(variableFxRendererContext) {
    super(variableFxRendererContext, RecolorableNumberDisplayRenderer.resolveDesign(variableFxRendererContext));
    let design = RecolorableNumberDisplayRenderer.resolveDesign(variableFxRendererContext);
    this._prebake = VariableFxConfigRendererPrebake.getOrCreate(variableFxRendererContext.config, () =>
      this.createPrebake(variableFxRendererContext, design),
    );
    this._paintRgb = this.resolvePaintRgb(variableFxRendererContext);
  }
  drawDigit(digit, destX, destY) {
    this.composer.drawSourceRegion(
      this._prebake.getOrCreateNumbersPrebake(this._paintRgb >>> 0),
      digit.sourceX,
      0,
      digit.width,
      this.digitHeight,
      destX,
      destY,
      BlendMode.NORMAL,
      255,
    );
  }
  resolveBitmapDataClassLayer() {
    return this._prebake.numbersLayer;
  }
  updateRendererData(variableFxRendererContext, timeMs) {
    this._paintRgb = this.resolvePaintRgb(variableFxRendererContext);
  }
  needsRendererUpdate() {
    return this._lastRenderedPaintRgb == null || this._lastRenderedPaintRgb !== this._paintRgb;
  }
  didRenderFrame() {
    this._lastRenderedPaintRgb = this._paintRgb;
  }
  createPrebake(variableFxRendererContext, design) {
    return new RecolorableNumberDisplayColorPrebake(this.resolveLayers(variableFxRendererContext, design));
  }
  resolveLayers(variableFxRendererContext, design) {
    return {
      darkening: this.getOptionalLayer(variableFxRendererContext, design.layers.darkening),
      lighting: this.getOptionalLayer(variableFxRendererContext, design.layers.lighting),
      numberLines: this.getOptionalLayer(variableFxRendererContext, design.layers.numberLines),
      numbers: this.getLayer(variableFxRendererContext, design.layers.numbers),
    };
  }
  getOptionalLayer(variableFxRendererContext, assetName) {
    return assetName == null ? null : this.getLayer(variableFxRendererContext, assetName);
  }
  getLayer(variableFxRendererContext, assetName) {
    let bitmapData = variableFxRendererContext.assetProvider?.getBitmapData(assetName);
    if (bitmapData == null) throw new Error("Missing Variable FX number display layer '" + assetName + "'.");
    return bitmapData;
  }
  resolvePaintRgb(variableFxRendererContext) {
    return VariableFxColorType.resolve(variableFxRendererContext.config.color).typeName ===
      VariableFxColorType.DYNAMIC_TEAM_COLOR
      ? VariableFxColorType.resolveTargetPaintColor(
          variableFxRendererContext.config.color,
          variableFxRendererContext.config.extra,
          0,
          variableFxRendererContext.status.extra,
        ).rgb | 0
      : VariableFxColorType.resolvePaintColor(
          variableFxRendererContext.config.color,
          variableFxRendererContext.config.extra,
        ).rgb | 0;
  }
  static resolveDesign(variableFxRendererContext) {
    let designName = VariableFxColorType.readExtra(variableFxRendererContext.config.extra, "design");
    let recolorableDesign = VariableFxNumberDisplayMetadata.getRecolorableDesign(designName);
    if (recolorableDesign == null)
      throw new Error("Unknown recolorable Variable FX number display design '" + (designName ?? "") + "'.");
    return recolorableDesign;
  }
};
