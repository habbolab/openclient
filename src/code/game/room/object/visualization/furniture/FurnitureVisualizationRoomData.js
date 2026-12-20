var FurnitureVisualizationRoomData = class {
  constructor(variableFxAssetProvider, variableFxRendererRegistry) {
    this._variableFxAssetProvider = variableFxAssetProvider;
    this._variableFxRendererRegistry = variableFxRendererRegistry;
  }
  static {
    __name(this, "FurnitureVisualizationRoomData");
  }
  _variableFxVisualizationManager = new VariableFxVisualizationManager();
  get variableFxVisualizationManager() {
    return this._variableFxVisualizationManager;
  }
  get variableFxAssetProvider() {
    return this._variableFxAssetProvider;
  }
  get variableFxRendererRegistry() {
    return this._variableFxRendererRegistry;
  }
  dispose() {
    if (this._variableFxVisualizationManager != null) {
      this._variableFxVisualizationManager.dispose();
      this._variableFxVisualizationManager = null;
    }
    this._variableFxAssetProvider = null;
    this._variableFxRendererRegistry = null;
  }
};
