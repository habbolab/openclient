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
  getFurniIconImage(isWallItem, typeId, extra, usePlaceholder = true) {
    let iconImage = this.getFurniIconImageInternal(isWallItem, typeId, extra);
    if (iconImage == null && usePlaceholder) {
      iconImage = this.getPlaceholder();
    }
    return iconImage;
  }
  getFurniIconImageAssetName(isWallItem, typeId, extra) {
    let assetName = this.getAssetName(isWallItem, typeId, extra);
    return this._assets?.hasAsset(assetName)
      ? assetName
      : (this.getFurniIconImageInternal(isWallItem, typeId, extra), null);
  }
  getData(isWallItem, typeId, extra) {
    return isWallItem
      ? this._sessionDataManager.getWallItemData(typeId)
      : this._sessionDataManager.getFloorItemData(typeId);
  }
  getClassName(isWallItem, typeId, extra) {
    let data = this.getData(isWallItem, typeId, extra);
    return data == null ? `${String(isWallItem)}_${typeId}_${extra}` : `${data.className}${extra}`;
  }
  getAssetName(isWallItem, typeId, extra) {
    let assetName = `${FurniIconImageManager.ASSET_NAME_PREFIX}${this.getClassName(isWallItem, typeId, extra)}`;
    let data = this.getData(isWallItem, typeId, extra);
    if (data?.hasIndexedColor) {
      assetName += `_${data.colourIndex}`;
    }
    return assetName;
  }
  getFurniIconImageInternal(isWallItem, typeId, extra) {
    let className = this.getClassName(isWallItem, typeId, extra);
    let assetName = this.getAssetName(isWallItem, typeId, extra);
    if (this._assets?.hasAsset(assetName)) return this._assets.getAssetByName(assetName)?.content?.clone() ?? null;
    let data = this.getData(isWallItem, typeId, extra);
    if (data == null) return null;
    let downloadUrl =
      `${this._configuration.getProperty("flash.dynamic.download.url")}${this._configuration.getProperty("flash.dynamic.icon.download.name.template")}`
        .replace("%revision%", String(data.revision))
        .replace("%typeid%", className)
        .replace("%param%", data.hasIndexedColor ? `_${data.colourIndex}` : "");
    if (!this._loadingInfo.hasKey(assetName)) {
      let assetFromFile = this._assets?.loadAssetFromFile(assetName, new URLRequest(downloadUrl), "image/png") ?? null;
      this._loadingInfo.add(assetName, [isWallItem, typeId, extra]);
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
  onFurniIconImageError = __name((event) => {
    let assetName = event.target?.assetName ?? "";
    if (assetName.length > 0) {
      this._loadingInfo.remove(assetName);
    }
  }, "onFurniIconImageError");
  onFurniIconImageReady = __name((event) => {
    let target = event.target;
    let assetName = target?.assetName ?? "";
    let requestInfo = this._loadingInfo.remove(assetName) ?? null;
    let bitmapData = target?.assetLoader?.content?.bitmapData ?? null;
    if (!(requestInfo == null || bitmapData == null)) {
      this._events?.dispatchEvent?.(
        new FurniIconImageReadyEvent(assetName, requestInfo[0], requestInfo[1], requestInfo[2], bitmapData.clone()),
      );
    }
  }, "onFurniIconImageReady");
};
