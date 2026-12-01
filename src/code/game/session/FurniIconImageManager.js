var FurniIconImageManager = class FurniIconImageManager {
  constructor(e, t, r, a) {
    this._assets = e;
    this._events = t;
    this._configuration = r;
    this._sessionDataManager = a;
    if (this._assets == null) {
      this._assets = new AssetLibrary("furni_icon_images");
    }
  }
  static {
    __name(this, "FurniIconImageManager");
  }
  static ASSET_NAME_PREFIX = "furni_icon_";
  _loadingInfo = new HabboMap();
  dispose() {
    this._assets = null;
  }
  getFurniIconImage(e, t, r, a = true) {
    let s = this.getFurniIconImageInternal(e, t, r);
    if (s == null && a) {
      s = this.getPlaceholder();
    }
    return s;
  }
  getFurniIconImageAssetName(e, t, r) {
    let a = this.getAssetName(e, t, r);
    return this._assets?.hasAsset(a) ? a : (this.getFurniIconImageInternal(e, t, r), null);
  }
  getData(e, t, r) {
    return e ? this._sessionDataManager.getWallItemData(t) : this._sessionDataManager.getFloorItemData(t);
  }
  getClassName(e, t, r) {
    let a = this.getData(e, t, r);
    return a == null ? `${String(e)}_${t}_${r}` : `${a.className}${r}`;
  }
  getAssetName(e, t, r) {
    let a = `${FurniIconImageManager.ASSET_NAME_PREFIX}${this.getClassName(e, t, r)}`;
    let s = this.getData(e, t, r);
    if (s?.hasIndexedColor) {
      a += `_${s.colourIndex}`;
    }
    return a;
  }
  getFurniIconImageInternal(e, t, r) {
    let a = this.getClassName(e, t, r);
    let s = this.getAssetName(e, t, r);
    if (this._assets?.hasAsset(s)) return this._assets.getAssetByName(s)?.content?.clone() ?? null;
    let o = this.getData(e, t, r);
    if (o == null) return null;
    let d =
      `${this._configuration.getProperty("flash.dynamic.download.url")}${this._configuration.getProperty("flash.dynamic.icon.download.name.template")}`
        .replace("%revision%", String(o.revision))
        .replace("%typeid%", a)
        .replace("%param%", o.hasIndexedColor ? `_${o.colourIndex}` : "");
    if (!this._loadingInfo.hasKey(s)) {
      let c = this._assets?.loadAssetFromFile(s, new URLRequest(d), "image/png") ?? null;
      this._loadingInfo.add(s, [e, t, r]);
      c?.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.onFurniIconImageReady);
      c?.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, this.onFurniIconImageError);
    }
    return null;
  }
  getPlaceholder() {
    let e = this._assets?.getAssetByName("loading_icon")?.content;
    return e instanceof BitmapData
      ? e.clone()
      : e instanceof BitmapDataAsset && e.content instanceof BitmapData
        ? e.content.clone()
        : new BitmapData(1, 1, true, 0);
  }
  onFurniIconImageError = __name((e) => {
    let r = e.target?.assetName ?? "";
    if (r.length > 0) {
      this._loadingInfo.remove(r);
    }
  }, "onFurniIconImageError");
  onFurniIconImageReady = __name((e) => {
    let t = e.target;
    let r = t?.assetName ?? "";
    let a = this._loadingInfo.remove(r) ?? null;
    let o = t?.assetLoader?.content?.bitmapData ?? null;
    if (!(a == null || o == null)) {
      this._events?.dispatchEvent?.(new FurniIconImageReadyEvent(r, a[0], a[1], a[2], o.clone()));
    }
  }, "onFurniIconImageReady");
};
