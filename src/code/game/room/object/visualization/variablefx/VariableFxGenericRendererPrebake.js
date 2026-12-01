var VariableFxGenericRendererPrebake = class {
  constructor(e, t) {
    this.data = e;
    this._disposeCallback = t;
  }
  static {
    __name(this, "VariableFxGenericRendererPrebake");
  }
  dispose() {
    if (this._disposeCallback != null) {
      this._disposeCallback();
      this._disposeCallback = null;
    }
    this.data = null;
  }
};
