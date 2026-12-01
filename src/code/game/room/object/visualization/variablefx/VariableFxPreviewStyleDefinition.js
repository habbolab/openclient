var VariableFxPreviewStyleDefinition = class {
  constructor(e, t, r, a, s, o, d, c, f, l, b = null, _ = null) {
    this.allowedColors = e;
    this.allowedRenderers = t;
    this.allowedWidths = r;
    this.category = a;
    this.categoryId = s;
    this.defaultColor = o;
    this.defaultRenderer = d;
    this.defaultWidth = c;
    this.serverStyle = f;
    this.variableFxStyleId = l;
    this.defaultConfigExtra = b ?? new HabboMap();
    this.defaultStatusExtra = _ ?? new HabboMap();
  }
  static {
    __name(this, "VariableFxPreviewStyleDefinition");
  }
  defaultConfigExtra;
  defaultStatusExtra;
};
