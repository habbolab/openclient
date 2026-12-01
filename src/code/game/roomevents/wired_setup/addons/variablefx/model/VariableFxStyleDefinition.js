var VariableFxStyleDefinition = class {
  constructor(e, t, r, a, s, o, d, c, f, l = null, b = null, _ = false) {
    this.id = e;
    this.localizationKey = t;
    this.runtimeStyle = r;
    this.defaultColor = d;
    this.defaultWidth = c;
    this.defaultRenderer = f;
    this.supportsIcon = _;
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
