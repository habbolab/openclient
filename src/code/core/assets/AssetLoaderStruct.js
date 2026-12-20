var AssetLoaderStruct = class extends EventDispatcherWrapper {
  constructor(assetName, assetLoader) {
    super();
    this.assetName = assetName;
    this._assetLoader = assetLoader;
  }
  static {
    __name(this, "AssetLoaderStruct");
  }
  get assetLoader() {
    return this._assetLoader;
  }
  dispose() {
    if (!this.disposed) {
      if (this._assetLoader != null && !this._assetLoader.disposed) {
        this._assetLoader.dispose();
      }
      this._assetLoader = null;
      super.dispose();
    }
  }
};
