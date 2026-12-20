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
  retrieveAsset(e, unknownICoreAssets1) {
    if (e == null || e.length === 0 || this._windowManager == null) return;
    let t = this.resolveAssetName(e);
    if (t == null) return;
    let assetByName = this._windowManager.assets.getAssetByName(t);
    if (assetByName != null) {
      unknownICoreAssets1?.receiveAsset(assetByName, t);
      return;
    }
    if (!(!t.startsWith("http://") && !t.startsWith("https://")))
      try {
        let assetFromFile = this._windowManager.assets.loadAssetFromFile(t, new URLRequest(t));
        if (assetFromFile != null && !assetFromFile.disposed) {
          let o = this._assetReceivers.get(t) ?? [];
          if (unknownICoreAssets1 != null) {
            o.push(unknownICoreAssets1);
          }
          this._assetReceivers.set(t, o);
          assetFromFile.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, (...d) => {
            this.passAssetToCallback(d[0] ?? null);
          });
        }
      } catch {
        let content = this._windowManager.assets.getAssetByName("missing_image_icon")?.content;
        if (unknownICoreAssets1 != null && content != null) {
          let bitmapDataAsset = new BitmapDataAsset(null);
          bitmapDataAsset.setUnknownContent(content.clone());
          unknownICoreAssets1.receiveAsset(bitmapDataAsset, t);
        }
      }
  }
  isSameAsset(e, r) {
    return r === this.resolveAssetName(e);
  }
  createAsset(e, r, t) {
    if (this._windowManager == null) throw new Error("ResourceManager is disposed.");
    let assetTypeDeclarationByClass = this._windowManager.assets.getAssetTypeDeclarationByClass(r);
    let s = new r(assetTypeDeclarationByClass);
    this._windowManager.assets.setAsset(e, s);
    s.setUnknownContent(t);
    return s;
  }
  removeAsset(e) {
    if (this._windowManager == null) return;
    let r = this.resolveAssetName(e);
    if (r == null) return;
    let assetByName = this._windowManager.assets.getAssetByName(r);
    if (assetByName != null) {
      this._windowManager.assets.removeAsset(assetByName);
    }
    // patch 046-room-thumbnail-refresh
    let i = this._windowManager.interpolate(e) ?? "";
    if (i.startsWith("http://") || i.startsWith("https://")) {
      this._ocRev.set(i, (this._ocRev.get(i) ?? 0) + 1);
    }
    // end patch 046-room-thumbnail-refresh
  }
  passAssetToCallback = __name((e = null) => {
    if (this._disposed || this._windowManager == null) return;
    let target = e?.target;
    if (target == null) return;
    let t = this._assetReceivers.get(target.assetName);
    if (t == null) return;
    let assetByName = this._windowManager.assets.getAssetByName(target.assetName);
    for (let s of t)
      if (s != null && !s.disposed && assetByName != null) {
        s.receiveAsset(assetByName, assetByName.url ?? target.assetName);
      }
    this._assetReceivers.delete(target.assetName);
  }, "passAssetToCallback");
  // patch 046-room-thumbnail-refresh
  _ocRev = new Map();
  resolveAssetName(e) {
    let r = this._windowManager?.interpolate(e) ?? null;
    let t = r == null ? null : this._ocRev.get(r);
    return t == null ? r : `${r}${r.includes("?") ? "&" : "?"}v=${t}`;
    // end patch 046-room-thumbnail-refresh
  }
};
