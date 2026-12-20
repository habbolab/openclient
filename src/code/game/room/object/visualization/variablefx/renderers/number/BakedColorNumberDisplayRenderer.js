var BakedColorNumberDisplayRenderer = class BakedColorNumberDisplayRenderer extends NumberDisplayRendererBase {
  static {
    __name(this, "BakedColorNumberDisplayRenderer");
  }
  static DEFAULT_COLOR_ROW = "GREEN";
  _bakedDesign;
  _lastRenderedSourceY = null;
  _numbers;
  _sourceY;
  _usesDynamicTeamColor;
  constructor(variableFxRendererContext) {
    super(variableFxRendererContext, BakedColorNumberDisplayRenderer.resolveDesign(variableFxRendererContext));
    let t = BakedColorNumberDisplayRenderer.resolveDesign(variableFxRendererContext);
    this._bakedDesign = t;
    this._numbers = this.getLayer(variableFxRendererContext, this.resolveNumbersAssetName(t));
    this._usesDynamicTeamColor =
      VariableFxColorType.resolve(variableFxRendererContext.config.color).typeName ===
      VariableFxColorType.DYNAMIC_TEAM_COLOR;
    this._sourceY = this.resolveSourceY(variableFxRendererContext, t);
  }
  drawDigit(e, t, r) {
    this.composer.drawSourceRegion(
      this._numbers,
      e.sourceX,
      this._sourceY,
      e.width,
      this.digitHeight,
      t,
      r,
      BlendMode.NORMAL,
      255,
    );
  }
  resolveBitmapDataClassLayer() {
    return this._numbers;
  }
  updateRendererData(variableFxRendererContext, t) {
    if (this._usesDynamicTeamColor) {
      this._sourceY = this.resolveSourceY(variableFxRendererContext, this._bakedDesign);
    }
  }
  needsRendererUpdate() {
    return this._lastRenderedSourceY == null || this._lastRenderedSourceY !== this._sourceY;
  }
  didRenderFrame() {
    this._lastRenderedSourceY = this._sourceY;
  }
  resolveSourceY(variableFxRendererContext, t) {
    let typeName = VariableFxColorType.resolve(variableFxRendererContext.config.color).typeName;
    let a =
      typeName === VariableFxColorType.DYNAMIC_TEAM_COLOR
        ? this.resolveDelegatedSourceColor(variableFxRendererContext, t)
        : typeName;
    let s = t.colorRows[a];
    if (s == null) {
      s = t.colorRows[BakedColorNumberDisplayRenderer.DEFAULT_COLOR_ROW];
    }
    return s == null ? 0 : s | 0;
  }
  resolveDelegatedSourceColor(variableFxRendererContext, t) {
    let r = VariableFxColorType.parseRgbColor(
      VariableFxColorType.readExtra(variableFxRendererContext.status.extra, "delegated_color"),
    );
    if (r != null) {
      for (let a in t.colorRows) if (VariableFxColorType.resolve(a).rgb >>> 0 === r >>> 0) return a;
    }
    return t.colorRows[VariableFxColorType.WHITE] != null
      ? VariableFxColorType.WHITE
      : BakedColorNumberDisplayRenderer.DEFAULT_COLOR_ROW;
  }
  resolveNumbersAssetName(e) {
    return "variablefx_number_" + String(e.design) + "_numbers";
  }
  getLayer(variableFxRendererContext, t) {
    let bitmapData = variableFxRendererContext.assetProvider?.getBitmapData(t);
    if (bitmapData == null) throw new Error("Missing Variable FX number display layer '" + t + "'.");
    return bitmapData;
  }
  static resolveDesign(variableFxRendererContext) {
    let t = VariableFxColorType.readExtra(variableFxRendererContext.config.extra, "design");
    let bakedColorDesign = VariableFxNumberDisplayMetadata.getBakedColorDesign(t);
    if (bakedColorDesign == null)
      throw new Error("Unknown baked-color Variable FX number display design '" + (t ?? "") + "'.");
    return bakedColorDesign;
  }
};
