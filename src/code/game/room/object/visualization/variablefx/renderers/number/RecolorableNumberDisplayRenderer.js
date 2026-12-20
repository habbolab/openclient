var RecolorableNumberDisplayRenderer = class RecolorableNumberDisplayRenderer extends NumberDisplayRendererBase {
  static {
    __name(this, "RecolorableNumberDisplayRenderer");
  }
  _paintRgb;
  _lastRenderedPaintRgb = null;
  _prebake;
  constructor(variableFxRendererContext) {
    super(variableFxRendererContext, RecolorableNumberDisplayRenderer.resolveDesign(variableFxRendererContext));
    let t = RecolorableNumberDisplayRenderer.resolveDesign(variableFxRendererContext);
    this._prebake = VariableFxConfigRendererPrebake.getOrCreate(variableFxRendererContext.config, () =>
      this.createPrebake(variableFxRendererContext, t),
    );
    this._paintRgb = this.resolvePaintRgb(variableFxRendererContext);
  }
  drawDigit(e, t, r) {
    this.composer.drawSourceRegion(
      this._prebake.getOrCreateNumbersPrebake(this._paintRgb >>> 0),
      e.sourceX,
      0,
      e.width,
      this.digitHeight,
      t,
      r,
      BlendMode.NORMAL,
      255,
    );
  }
  resolveBitmapDataClassLayer() {
    return this._prebake.numbersLayer;
  }
  updateRendererData(variableFxRendererContext, t) {
    this._paintRgb = this.resolvePaintRgb(variableFxRendererContext);
  }
  needsRendererUpdate() {
    return this._lastRenderedPaintRgb == null || this._lastRenderedPaintRgb !== this._paintRgb;
  }
  didRenderFrame() {
    this._lastRenderedPaintRgb = this._paintRgb;
  }
  createPrebake(variableFxRendererContext, t) {
    return new RecolorableNumberDisplayColorPrebake(this.resolveLayers(variableFxRendererContext, t));
  }
  resolveLayers(variableFxRendererContext, t) {
    return {
      darkening: this.getOptionalLayer(variableFxRendererContext, t.layers.darkening),
      lighting: this.getOptionalLayer(variableFxRendererContext, t.layers.lighting),
      numberLines: this.getOptionalLayer(variableFxRendererContext, t.layers.numberLines),
      numbers: this.getLayer(variableFxRendererContext, t.layers.numbers),
    };
  }
  getOptionalLayer(variableFxRendererContext, t) {
    return t == null ? null : this.getLayer(variableFxRendererContext, t);
  }
  getLayer(variableFxRendererContext, t) {
    let bitmapData = variableFxRendererContext.assetProvider?.getBitmapData(t);
    if (bitmapData == null) throw new Error("Missing Variable FX number display layer '" + t + "'.");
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
    let t = VariableFxColorType.readExtra(variableFxRendererContext.config.extra, "design");
    let recolorableDesign = VariableFxNumberDisplayMetadata.getRecolorableDesign(t);
    if (recolorableDesign == null)
      throw new Error("Unknown recolorable Variable FX number display design '" + (t ?? "") + "'.");
    return recolorableDesign;
  }
};
