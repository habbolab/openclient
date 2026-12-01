var VariableFxVisualizer = class {
  constructor(e, t, r, a, s) {
    this._config = e;
    this._status = t;
    this._assetProvider = a;
    this._registry = s;
    this._context = this.createContext();
    let o = this.resolveRendererFactory(e);
    if (o == null) throw new Error(this.createMissingRendererMessage(e));
    this._renderer = o(this._context);
    this._rendererPrebake = e.rendererPrebake;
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
  updateData(e, t) {
    this._status = e;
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
    let e = this._status.effectiveOverrideMinValue;
    let t = this._status.effectiveOverrideMaxValue;
    let r = e == null ? this._config.defaultMinValue : Number(e);
    let a = t == null ? this._config.defaultMaxValue : Number(t);
    let s = this.calculateProgress(this._status.value, r, a);
    return new VariableFxRendererContext(this._assetProvider, this._config, this._status, r, a, s, this._registry);
  }
  resolveRendererFactory(e) {
    if (e.rendererId >= 0) {
      let t = this._registry.resolveByServerRenderer(e.rendererId);
      if (t != null) return t;
    }
    return this._registry.resolve(e.category, e.renderer);
  }
  createMissingRendererMessage(e) {
    return e.rendererId >= 0
      ? "No Variable FX renderer registered for server renderer id '" + e.rendererId + "'."
      : "No Variable FX renderer registered for category '" + e.category + "' and renderer '" + e.renderer + "'.";
  }
  isRendererPrebakeStale() {
    return this._rendererPrebake != null && this._config.rendererPrebake !== this._rendererPrebake;
  }
  calculateProgress(e, t, r) {
    return !isFinite(e) || !isFinite(t) || !isFinite(r) || r === t ? 0 : Math.max(0, Math.min(1, (e - t) / (r - t)));
  }
};
