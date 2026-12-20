var VariableFxStyleDefinition = class {
  constructor(
    e,
    localizationKey,
    runtimeStyle,
    a,
    s,
    o,
    defaultColor,
    defaultWidth,
    defaultRenderer,
    l = null,
    b = null,
    supportsIcon = false,
  ) {
    this.id = e;
    this.localizationKey = localizationKey;
    this.runtimeStyle = runtimeStyle;
    this.defaultColor = defaultColor;
    this.defaultWidth = defaultWidth;
    this.defaultRenderer = defaultRenderer;
    this.supportsIcon = supportsIcon;
    this.colorOptions = a ?? [];
    this.widthOptions = s ?? [];
    this.rendererOptions = o ?? [];
    this.extra = l ?? new HabboMap();
    this.defaultStatusExtra = b ?? new HabboMap();
  }
  static {
    __name(this, "VariableFxStyleDefinition");
  }
  colorOptions;
  widthOptions;
  rendererOptions;
  extra;
  defaultStatusExtra;
  get hasColorOptions() {
    return this.colorOptions.length > 0 && this.defaultColor.runtimeValue !== VariableFxColorType.NOT_APPLICABLE;
  }
  get hasWidthOptions() {
    return this.widthOptions.length > 0 && this.defaultWidth.runtimeValue !== VariableFxWidth.NOT_APPLICABLE;
  }
  get hasRendererOptions() {
    return this.rendererOptions.length > 1;
  }
};
