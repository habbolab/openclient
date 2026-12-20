var VariableFxStyleDefinition = class {
  constructor(
    id,
    localizationKey,
    runtimeStyle,
    colorOptions,
    widthOptions,
    rendererOptions,
    defaultColor,
    defaultWidth,
    defaultRenderer,
    extra = null,
    defaultStatusExtra = null,
    supportsIcon = false,
  ) {
    this.id = id;
    this.localizationKey = localizationKey;
    this.runtimeStyle = runtimeStyle;
    this.defaultColor = defaultColor;
    this.defaultWidth = defaultWidth;
    this.defaultRenderer = defaultRenderer;
    this.supportsIcon = supportsIcon;
    this.colorOptions = colorOptions ?? [];
    this.widthOptions = widthOptions ?? [];
    this.rendererOptions = rendererOptions ?? [];
    this.extra = extra ?? new HabboMap();
    this.defaultStatusExtra = defaultStatusExtra ?? new HabboMap();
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
