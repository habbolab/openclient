var ResourceManager = class {
  constructor(windowManager) {
    this._windowManager = windowManager;
  }
  static {
    __name(this, "ResourceManager");
  }
  _disposed = false;
  _assetReceivers = new Map();
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this._windowManager = null;
      this._assetReceivers.clear();
      this._disposed = true;
    }
  }
  retrieveAsset(assetName, unknownICoreAssets1) {
    if (assetName == null || assetName.length === 0 || this._windowManager == null) return;
    let resolvedName = this.resolveAssetName(assetName);
    if (resolvedName == null) return;
    let assetByName = this._windowManager.assets.getAssetByName(resolvedName);
    if (assetByName != null) {
      unknownICoreAssets1?.receiveAsset(assetByName, resolvedName);
      return;
    }
    if (!(!resolvedName.startsWith("http://") && !resolvedName.startsWith("https://")))
      try {
        let assetFromFile = this._windowManager.assets.loadAssetFromFile(resolvedName, new URLRequest(resolvedName));
        if (assetFromFile != null && !assetFromFile.disposed) {
          let receivers = this._assetReceivers.get(resolvedName) ?? [];
          if (unknownICoreAssets1 != null) {
            receivers.push(unknownICoreAssets1);
          }
          this._assetReceivers.set(resolvedName, receivers);
          assetFromFile.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, (...args) => {
            this.passAssetToCallback(args[0] ?? null);
          });
        }
      } catch {
        let content = this._windowManager.assets.getAssetByName("missing_image_icon")?.content;
        if (unknownICoreAssets1 != null && content != null) {
          let bitmapDataAsset = new BitmapDataAsset(null);
          bitmapDataAsset.setUnknownContent(content.clone());
          unknownICoreAssets1.receiveAsset(bitmapDataAsset, resolvedName);
        }
      }
  }
  isSameAsset(assetName, resolvedName) {
    return resolvedName === this.resolveAssetName(assetName);
  }
  createAsset(assetName, assetClass, content) {
    if (this._windowManager == null) throw new Error("ResourceManager is disposed.");
    let assetTypeDeclarationByClass = this._windowManager.assets.getAssetTypeDeclarationByClass(assetClass);
    let asset = new assetClass(assetTypeDeclarationByClass);
    this._windowManager.assets.setAsset(assetName, asset);
    asset.setUnknownContent(content);
    return asset;
  }
  removeAsset(assetName) {
    if (this._windowManager == null) return;
    let resolvedName = this.resolveAssetName(assetName);
    if (resolvedName == null) return;
    let assetByName = this._windowManager.assets.getAssetByName(resolvedName);
    if (assetByName != null) {
      this._windowManager.assets.removeAsset(assetByName);
    }
    // patch 046-room-thumbnail-refresh
    let interpolatedName = this._windowManager.interpolate(assetName) ?? "";
    if (interpolatedName.startsWith("http://") || interpolatedName.startsWith("https://")) {
      this._ocRev.set(interpolatedName, (this._ocRev.get(interpolatedName) ?? 0) + 1);
    }
    // end patch 046-room-thumbnail-refresh
  }
  passAssetToCallback = __name((event = null) => {
    if (this._disposed || this._windowManager == null) return;
    let target = event?.target;
    if (target == null) return;
    let receivers = this._assetReceivers.get(target.assetName);
    if (receivers == null) return;
    let assetByName = this._windowManager.assets.getAssetByName(target.assetName);
    for (let receiver of receivers)
      if (receiver != null && !receiver.disposed && assetByName != null) {
        receiver.receiveAsset(assetByName, assetByName.url ?? target.assetName);
      }
    this._assetReceivers.delete(target.assetName);
  }, "passAssetToCallback");
  // patch 046-room-thumbnail-refresh
  _ocRev = new Map();
  resolveAssetName(assetName) {
    let interpolatedName = this._windowManager?.interpolate(assetName) ?? null;
    let revision = interpolatedName == null ? null : this._ocRev.get(interpolatedName);
    return revision == null
      ? interpolatedName
      : `${interpolatedName}${interpolatedName.includes("?") ? "&" : "?"}v=${revision}`;
    // end patch 046-room-thumbnail-refresh
  }
};
