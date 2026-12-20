var VariableFxConfigRendererPrebake = class {
  static {
    __name(this, "VariableFxConfigRendererPrebake");
  }
  static getOrCreate(variableFxConfigData, callback) {
    variableFxConfigData.rendererPrebake != null || (variableFxConfigData.rendererPrebake = callback());
    return variableFxConfigData.rendererPrebake;
  }
  static disposeConfigPrebake(variableFxConfigData) {
    if (variableFxConfigData.rendererPrebake != null) {
      variableFxConfigData.rendererPrebake.dispose();
      variableFxConfigData.rendererPrebake = null;
    }
  }
};
