var RecolorableNumberDisplayRenderer = class RecolorableNumberDisplayRenderer extends NumberDisplayRendererBase {
  static {
    __name(this, "RecolorableNumberDisplayRenderer");
  }
  _paintRgb;
  _lastRenderedPaintRgb = null;
  _prebake;
  constructor(e) {
    super(e, RecolorableNumberDisplayRenderer.resolveDesign(e));
    let t = RecolorableNumberDisplayRenderer.resolveDesign(e);
    this._prebake = VariableFxConfigRendererPrebake.getOrCreate(e.config, () => this.createPrebake(e, t));
    this._paintRgb = this.resolvePaintRgb(e);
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
  updateRendererData(e, t) {
    this._paintRgb = this.resolvePaintRgb(e);
  }
  needsRendererUpdate() {
    return this._lastRenderedPaintRgb == null || this._lastRenderedPaintRgb !== this._paintRgb;
  }
  didRenderFrame() {
    this._lastRenderedPaintRgb = this._paintRgb;
  }
  createPrebake(e, t) {
    return new RecolorableNumberDisplayColorPrebake(this.resolveLayers(e, t));
  }
  resolveLayers(e, t) {
    return {
      darkening: this.getOptionalLayer(e, t.layers.darkening),
      lighting: this.getOptionalLayer(e, t.layers.lighting),
      numberLines: this.getOptionalLayer(e, t.layers.numberLines),
      numbers: this.getLayer(e, t.layers.numbers),
    };
  }
  getOptionalLayer(e, t) {
    return t == null ? null : this.getLayer(e, t);
  }
  getLayer(e, t) {
    let r = e.assetProvider?.getBitmapData(t);
    if (r == null) throw new Error("Missing Variable FX number display layer '" + t + "'.");
    return r;
  }
  resolvePaintRgb(e) {
    return VariableFxColorType.resolve(e.config.color).typeName === VariableFxColorType.DYNAMIC_TEAM_COLOR
      ? VariableFxColorType.resolveTargetPaintColor(e.config.color, e.config.extra, 0, e.status.extra).rgb | 0
      : VariableFxColorType.resolvePaintColor(e.config.color, e.config.extra).rgb | 0;
  }
  static resolveDesign(e) {
    let t = VariableFxColorType.readExtra(e.config.extra, "design");
    let r = VariableFxNumberDisplayMetadata.getRecolorableDesign(t);
    if (r == null) throw new Error("Unknown recolorable Variable FX number display design '" + (t ?? "") + "'.");
    return r;
  }
};
