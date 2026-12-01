var VariableFxConfigRendererPrebake = class {
  static {
    __name(this, "VariableFxConfigRendererPrebake");
  }
  static getOrCreate(e, t) {
    e.rendererPrebake != null || (e.rendererPrebake = t());
    return e.rendererPrebake;
  }
  static disposeConfigPrebake(e) {
    if (e.rendererPrebake != null) {
      e.rendererPrebake.dispose();
      e.rendererPrebake = null;
    }
  }
};
