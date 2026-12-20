var FurniIconImageManager = class FurniIconImageManager {
  constructor(assets, events, configuration, sessionDataManager) {
    this._assets = assets;
    this._events = events;
    this._configuration = configuration;
    this._sessionDataManager = sessionDataManager;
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
    let assetName = this.getAssetName(e, t, r);
    return this._assets?.hasAsset(assetName) ? assetName : (this.getFurniIconImageInternal(e, t, r), null);
  }
  getData(e, t, r) {
    return e ? this._sessionDataManager.getWallItemData(t) : this._sessionDataManager.getFloorItemData(t);
  }
  getClassName(e, t, r) {
    let data = this.getData(e, t, r);
    return data == null ? `${String(e)}_${t}_${r}` : `${data.className}${r}`;
  }
  getAssetName(e, t, r) {
    let a = `${FurniIconImageManager.ASSET_NAME_PREFIX}${this.getClassName(e, t, r)}`;
    let data = this.getData(e, t, r);
    if (data?.hasIndexedColor) {
      a += `_${data.colourIndex}`;
    }
    return a;
  }
  getFurniIconImageInternal(e, t, r) {
    let className = this.getClassName(e, t, r);
    let assetName = this.getAssetName(e, t, r);
    if (this._assets?.hasAsset(assetName)) return this._assets.getAssetByName(assetName)?.content?.clone() ?? null;
    let data = this.getData(e, t, r);
    if (data == null) return null;
    let d =
      `${this._configuration.getProperty("flash.dynamic.download.url")}${this._configuration.getProperty("flash.dynamic.icon.download.name.template")}`
        .replace("%revision%", String(data.revision))
        .replace("%typeid%", className)
        .replace("%param%", data.hasIndexedColor ? `_${data.colourIndex}` : "");
    if (!this._loadingInfo.hasKey(assetName)) {
      let assetFromFile = this._assets?.loadAssetFromFile(assetName, new URLRequest(d), "image/png") ?? null;
      this._loadingInfo.add(assetName, [e, t, r]);
      assetFromFile?.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.onFurniIconImageReady);
      assetFromFile?.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, this.onFurniIconImageError);
    }
    return null;
  }
  getPlaceholder() {
    let content = this._assets?.getAssetByName("loading_icon")?.content;
    return content instanceof BitmapData
      ? content.clone()
      : content instanceof BitmapDataAsset && content.content instanceof BitmapData
        ? content.content.clone()
        : new BitmapData(1, 1, true, 0);
  }
  onFurniIconImageError = __name((e) => {
    let assetName = e.target?.assetName ?? "";
    if (assetName.length > 0) {
      this._loadingInfo.remove(assetName);
    }
  }, "onFurniIconImageError");
  onFurniIconImageReady = __name((e) => {
    let target = e.target;
    let assetName = target?.assetName ?? "";
    let a = this._loadingInfo.remove(assetName) ?? null;
    let bitmapData = target?.assetLoader?.content?.bitmapData ?? null;
    if (!(a == null || bitmapData == null)) {
      this._events?.dispatchEvent?.(new FurniIconImageReadyEvent(assetName, a[0], a[1], a[2], bitmapData.clone()));
    }
  }, "onFurniIconImageReady");
};
