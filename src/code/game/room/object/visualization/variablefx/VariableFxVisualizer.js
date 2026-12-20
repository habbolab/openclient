var VariableFxVisualizer = class {
  constructor(config, status, r, assetProvider, registry) {
    this._config = config;
    this._status = status;
    this._assetProvider = assetProvider;
    this._registry = registry;
    this._context = this.createContext();
    let o = this.resolveRendererFactory(config);
    if (o == null) throw new Error(this.createMissingRendererMessage(config));
    this._renderer = o(this._context);
    this._rendererPrebake = config.rendererPrebake;
    this._renderer.updateData(this._context, r);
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
  updateData(status, t) {
    this._status = status;
    this._context = this.createContext();
    this._requiresAnimationTick = true;
    this._renderer.updateData(this._context, t);
  }
  needsUpdate(e) {
    if (this.isRendererPrebakeStale()) {
      this._requiresAnimationTick = false;
      return false;
    }
    let t = this._renderer.needsUpdate(e);
    this._requiresAnimationTick = t || this._renderer.isContinuous;
    return t;
  }
  update(e) {
    if (this.isRendererPrebakeStale()) {
      this._requiresAnimationTick = false;
      return false;
    }
    let t = this._renderer.update(e);
    this._requiresAnimationTick = t || this._renderer.isContinuous || this._renderer.needsUpdate(e);
    return t;
  }
  dispose() {
    this._renderer.dispose();
  }
  createContext() {
    let effectiveOverrideMinValue = this._status.effectiveOverrideMinValue;
    let effectiveOverrideMaxValue = this._status.effectiveOverrideMaxValue;
    let r = effectiveOverrideMinValue == null ? this._config.defaultMinValue : Number(effectiveOverrideMinValue);
    let a = effectiveOverrideMaxValue == null ? this._config.defaultMaxValue : Number(effectiveOverrideMaxValue);
    let s = this.calculateProgress(this._status.value, r, a);
    return new VariableFxRendererContext(this._assetProvider, this._config, this._status, r, a, s, this._registry);
  }
  resolveRendererFactory(variableFxConfigData) {
    if (variableFxConfigData.rendererId >= 0) {
      let t = this._registry.resolveByServerRenderer(variableFxConfigData.rendererId);
      if (t != null) return t;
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
  calculateProgress(e, t, r) {
    return !isFinite(e) || !isFinite(t) || !isFinite(r) || r === t ? 0 : Math.max(0, Math.min(1, (e - t) / (r - t)));
  }
};
