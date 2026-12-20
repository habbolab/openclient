var VariableFxPreviewStyleDefinition = class {
  constructor(
    allowedColors,
    allowedRenderers,
    allowedWidths,
    category,
    categoryId,
    defaultColor,
    defaultRenderer,
    defaultWidth,
    serverStyle,
    variableFxStyleId,
    b = null,
    _ = null,
  ) {
    this.allowedColors = allowedColors;
    this.allowedRenderers = allowedRenderers;
    this.allowedWidths = allowedWidths;
    this.category = category;
    this.categoryId = categoryId;
    this.defaultColor = defaultColor;
    this.defaultRenderer = defaultRenderer;
    this.defaultWidth = defaultWidth;
    this.serverStyle = serverStyle;
    this.variableFxStyleId = variableFxStyleId;
    this.defaultConfigExtra = b ?? new HabboMap();
    this.defaultStatusExtra = _ ?? new HabboMap();
  }
  static {
    __name(this, "VariableFxPreviewStyleDefinition");
  }
  defaultConfigExtra;
  defaultStatusExtra;
};
