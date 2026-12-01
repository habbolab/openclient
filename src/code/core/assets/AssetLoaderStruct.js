var AssetLoaderStruct = class extends EventDispatcherWrapper {
  constructor(t, r) {
    super();
    this.assetName = t;
    this._assetLoader = r;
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
