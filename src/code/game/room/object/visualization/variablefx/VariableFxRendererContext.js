var VariableFxRendererContext = class {
  constructor(assetProvider, config, status, effectiveMinValue, effectiveMaxValue, progress, rendererRegistry = null) {
    this.assetProvider = assetProvider;
    this.config = config;
    this.status = status;
    this.effectiveMinValue = effectiveMinValue;
    this.effectiveMaxValue = effectiveMaxValue;
    this.progress = progress;
    this.rendererRegistry = rendererRegistry;
  }
  static {
    __name(this, "VariableFxRendererContext");
  }
};
