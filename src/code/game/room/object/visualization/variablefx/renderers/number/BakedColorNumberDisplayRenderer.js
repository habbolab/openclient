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
    let design = BakedColorNumberDisplayRenderer.resolveDesign(variableFxRendererContext);
    this._bakedDesign = design;
    this._numbers = this.getLayer(variableFxRendererContext, this.resolveNumbersAssetName(design));
    this._usesDynamicTeamColor =
      VariableFxColorType.resolve(variableFxRendererContext.config.color).typeName ===
      VariableFxColorType.DYNAMIC_TEAM_COLOR;
    this._sourceY = this.resolveSourceY(variableFxRendererContext, design);
  }
  drawDigit(digit, destX, destY) {
    this.composer.drawSourceRegion(
      this._numbers,
      digit.sourceX,
      this._sourceY,
      digit.width,
      this.digitHeight,
      destX,
      destY,
      BlendMode.NORMAL,
      255,
    );
  }
  resolveBitmapDataClassLayer() {
    return this._numbers;
  }
  updateRendererData(variableFxRendererContext, timeMs) {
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
  resolveSourceY(variableFxRendererContext, design) {
    let typeName = VariableFxColorType.resolve(variableFxRendererContext.config.color).typeName;
    let colorName =
      typeName === VariableFxColorType.DYNAMIC_TEAM_COLOR
        ? this.resolveDelegatedSourceColor(variableFxRendererContext, design)
        : typeName;
    let sourceY = design.colorRows[colorName];
    if (sourceY == null) {
      sourceY = design.colorRows[BakedColorNumberDisplayRenderer.DEFAULT_COLOR_ROW];
    }
    return sourceY == null ? 0 : sourceY | 0;
  }
  resolveDelegatedSourceColor(variableFxRendererContext, design) {
    let delegatedRgb = VariableFxColorType.parseRgbColor(
      VariableFxColorType.readExtra(variableFxRendererContext.status.extra, "delegated_color"),
    );
    if (delegatedRgb != null) {
      for (let colorName in design.colorRows)
        if (VariableFxColorType.resolve(colorName).rgb >>> 0 === delegatedRgb >>> 0) return colorName;
    }
    return design.colorRows[VariableFxColorType.WHITE] != null
      ? VariableFxColorType.WHITE
      : BakedColorNumberDisplayRenderer.DEFAULT_COLOR_ROW;
  }
  resolveNumbersAssetName(design) {
    return "variablefx_number_" + String(design.design) + "_numbers";
  }
  getLayer(variableFxRendererContext, assetName) {
    let bitmapData = variableFxRendererContext.assetProvider?.getBitmapData(assetName);
    if (bitmapData == null) throw new Error("Missing Variable FX number display layer '" + assetName + "'.");
    return bitmapData;
  }
  static resolveDesign(variableFxRendererContext) {
    let designName = VariableFxColorType.readExtra(variableFxRendererContext.config.extra, "design");
    let bakedColorDesign = VariableFxNumberDisplayMetadata.getBakedColorDesign(designName);
    if (bakedColorDesign == null)
      throw new Error("Unknown baked-color Variable FX number display design '" + (designName ?? "") + "'.");
    return bakedColorDesign;
  }
};
