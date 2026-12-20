var VariableFxVisualizer = class {
  constructor(config, status, currentTime, assetProvider, registry) {
    this._config = config;
    this._status = status;
    this._assetProvider = assetProvider;
    this._registry = registry;
    this._context = this.createContext();
    let rendererFactory = this.resolveRendererFactory(config);
    if (rendererFactory == null) throw new Error(this.createMissingRendererMessage(config));
    this._renderer = rendererFactory(this._context);
    this._rendererPrebake = config.rendererPrebake;
    this._renderer.updateData(this._context, currentTime);
  }
  static {
    __name(this, "VariableFxVisualizer");
  }
  _context;
  _renderer;
  _rendererPrebake;
  _requiresAnimationTick = true;
  get frame() {
    return this._renderer.frame;
  }
  get requiresAnimationTick() {
    return this._requiresAnimationTick;
  }
  updateData(status, currentTime) {
    this._status = status;
    this._context = this.createContext();
    this._requiresAnimationTick = true;
    this._renderer.updateData(this._context, currentTime);
  }
  needsUpdate(time) {
    if (this.isRendererPrebakeStale()) {
      this._requiresAnimationTick = false;
      return false;
    }
    let needsUpdate = this._renderer.needsUpdate(time);
    this._requiresAnimationTick = needsUpdate || this._renderer.isContinuous;
    return needsUpdate;
  }
  update(time) {
    if (this.isRendererPrebakeStale()) {
      this._requiresAnimationTick = false;
      return false;
    }
    let updated = this._renderer.update(time);
    this._requiresAnimationTick = updated || this._renderer.isContinuous || this._renderer.needsUpdate(time);
    return updated;
  }
  dispose() {
    this._renderer.dispose();
  }
  createContext() {
    let effectiveOverrideMinValue = this._status.effectiveOverrideMinValue;
    let effectiveOverrideMaxValue = this._status.effectiveOverrideMaxValue;
    let minValue = effectiveOverrideMinValue == null ? this._config.defaultMinValue : Number(effectiveOverrideMinValue);
    let maxValue = effectiveOverrideMaxValue == null ? this._config.defaultMaxValue : Number(effectiveOverrideMaxValue);
    let progress = this.calculateProgress(this._status.value, minValue, maxValue);
    return new VariableFxRendererContext(
      this._assetProvider,
      this._config,
      this._status,
      minValue,
      maxValue,
      progress,
      this._registry,
    );
  }
  resolveRendererFactory(variableFxConfigData) {
    if (variableFxConfigData.rendererId >= 0) {
      let rendererFactory = this._registry.resolveByServerRenderer(variableFxConfigData.rendererId);
      if (rendererFactory != null) return rendererFactory;
    }
    return this._registry.resolve(variableFxConfigData.category, variableFxConfigData.renderer);
  }
  createMissingRendererMessage(variableFxConfigData) {
    return variableFxConfigData.rendererId >= 0
      ? "No Variable FX renderer registered for server renderer id '" + variableFxConfigData.rendererId + "'."
      : "No Variable FX renderer registered for category '" +
          variableFxConfigData.category +
          "' and renderer '" +
          variableFxConfigData.renderer +
          "'.";
  }
  isRendererPrebakeStale() {
    return this._rendererPrebake != null && this._config.rendererPrebake !== this._rendererPrebake;
  }
  calculateProgress(value, minValue, maxValue) {
    return !isFinite(value) || !isFinite(minValue) || !isFinite(maxValue) || maxValue === minValue
      ? 0
      : Math.max(0, Math.min(1, (value - minValue) / (maxValue - minValue)));
  }
};
