var ResourceManager = class {
  constructor(e) {
    this._windowManager = e;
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
  retrieveAsset(e, r) {
    if (e == null || e.length === 0 || this._windowManager == null) return;
    let t = this.resolveAssetName(e);
    if (t == null) return;
    let i = this._windowManager.assets.getAssetByName(t);
    if (i != null) {
      r?.receiveAsset(i, t);
      return;
    }
    if (!(!t.startsWith("http://") && !t.startsWith("https://")))
      try {
        let s = this._windowManager.assets.loadAssetFromFile(t, new URLRequest(t));
        if (s != null && !s.disposed) {
          let o = this._assetReceivers.get(t) ?? [];
          if (r != null) {
            o.push(r);
          }
          this._assetReceivers.set(t, o);
          s.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, (...d) => {
            this.passAssetToCallback(d[0] ?? null);
          });
        }
      } catch {
        let o = this._windowManager.assets.getAssetByName("missing_image_icon")?.content;
        if (r != null && o != null) {
          let d = new BitmapDataAsset(null);
          d.setUnknownContent(o.clone());
          r.receiveAsset(d, t);
        }
      }
  }
  isSameAsset(e, r) {
    return r === this.resolveAssetName(e);
  }
  createAsset(e, r, t) {
    if (this._windowManager == null) throw new Error("ResourceManager is disposed.");
    let i = this._windowManager.assets.getAssetTypeDeclarationByClass(r);
    let s = new r(i);
    this._windowManager.assets.setAsset(e, s);
    s.setUnknownContent(t);
    return s;
  }
  removeAsset(e) {
    if (this._windowManager == null) return;
    let r = this.resolveAssetName(e);
    if (r == null) return;
    let t = this._windowManager.assets.getAssetByName(r);
    if (t != null) {
      this._windowManager.assets.removeAsset(t);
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
    let r = e?.target;
    if (r == null) return;
    let t = this._assetReceivers.get(r.assetName);
    if (t == null) return;
    let i = this._windowManager.assets.getAssetByName(r.assetName);
    for (let s of t)
      if (s != null && !s.disposed && i != null) {
        s.receiveAsset(i, i.url ?? r.assetName);
      }
    this._assetReceivers.delete(r.assetName);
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
