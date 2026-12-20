var VariableFxGenericRendererPrebake = class {
  constructor(data, disposeCallback) {
    this.data = data;
    this._disposeCallback = disposeCallback;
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
