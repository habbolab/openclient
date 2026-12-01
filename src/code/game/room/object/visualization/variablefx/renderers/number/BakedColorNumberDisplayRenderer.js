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
  constructor(e) {
    super(e, BakedColorNumberDisplayRenderer.resolveDesign(e));
    let t = BakedColorNumberDisplayRenderer.resolveDesign(e);
    this._bakedDesign = t;
    this._numbers = this.getLayer(e, this.resolveNumbersAssetName(t));
    this._usesDynamicTeamColor =
      VariableFxColorType.resolve(e.config.color).typeName === VariableFxColorType.DYNAMIC_TEAM_COLOR;
    this._sourceY = this.resolveSourceY(e, t);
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
  updateRendererData(e, t) {
    if (this._usesDynamicTeamColor) {
      this._sourceY = this.resolveSourceY(e, this._bakedDesign);
    }
  }
  needsRendererUpdate() {
    return this._lastRenderedSourceY == null || this._lastRenderedSourceY !== this._sourceY;
  }
  didRenderFrame() {
    this._lastRenderedSourceY = this._sourceY;
  }
  resolveSourceY(e, t) {
    let r = VariableFxColorType.resolve(e.config.color).typeName;
    let a = r === VariableFxColorType.DYNAMIC_TEAM_COLOR ? this.resolveDelegatedSourceColor(e, t) : r;
    let s = t.colorRows[a];
    if (s == null) {
      s = t.colorRows[BakedColorNumberDisplayRenderer.DEFAULT_COLOR_ROW];
    }
    return s == null ? 0 : s | 0;
  }
  resolveDelegatedSourceColor(e, t) {
    let r = VariableFxColorType.parseRgbColor(VariableFxColorType.readExtra(e.status.extra, "delegated_color"));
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
  getLayer(e, t) {
    let r = e.assetProvider?.getBitmapData(t);
    if (r == null) throw new Error("Missing Variable FX number display layer '" + t + "'.");
    return r;
  }
  static resolveDesign(e) {
    let t = VariableFxColorType.readExtra(e.config.extra, "design");
    let r = VariableFxNumberDisplayMetadata.getBakedColorDesign(t);
    if (r == null) throw new Error("Unknown baked-color Variable FX number display design '" + (t ?? "") + "'.");
    return r;
  }
};
