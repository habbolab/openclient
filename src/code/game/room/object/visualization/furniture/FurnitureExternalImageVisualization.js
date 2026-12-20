var FurnitureExternalImageVisualization = class extends ExternalIsometricImageFurniVisualization {
  static {
    __name(this, "FurnitureExternalImageVisualization");
  }
  _useExtraDataService = false;
  _baseUrl = "";
  _extraDataUrl = "";
  _url = null;
  _extraDataRequested = false;
  _thumbnailPathPrefix = "";
  _externalImageUUID = null;
  constructor() {
    super();
    this.hasOutline = true;
  }
  setExternalBaseUrls(baseUrl, extraDataUrl, useExtraDataService) {
    this._baseUrl = baseUrl;
    this._extraDataUrl = extraDataUrl;
    this._useExtraDataService = useExtraDataService;
  }
  dispose() {
    ExtraDataManager.furnitureDisposed(this);
    super.dispose();
  }
  getImage(fillColor, objectId) {
    if (this.assetCollection == null) return new BitmapData(1, 1, true, 0);
    let assetName = this.getFullThumbnailAssetName(objectId, 32);
    if (this.assetCollection.getAsset(assetName) == null && this.object != null) {
      assetName = `${this.object.getType()}_icon_a`;
    }
    let content = this.assetCollection.getAsset(assetName)?.asset?.content;
    return content != null ? content.clone() : new BitmapData(1, 1, true, 0);
  }
  getExternalImageUUID() {
    return this._externalImageUUID ?? "";
  }
  getExtraDataUrl() {
    return this._extraDataUrl;
  }
  onUrlFromExtraDataService(event) {
    this._url = this.buildThumbnailUrl(event, this._thumbnailPathPrefix);
  }
  getThumbnailURL() {
    if (this.object == null || this._baseUrl === "disabled" || this._url === ExtraDataManager.STATUS_REJECTED)
      return null;
    if (this._url != null) return this._url;
    let string = this.object.getModel()?.getString(RoomObjectVariableEnum.FURNITURE_DATA) ?? "";
    if (string.length === 0) return null;
    try {
      this._thumbnailPathPrefix = this.object.getType().includes("external_image_wallitem_poster")
        ? ""
        : "postcards/selfie/";
      let jsonValue = this.getJsonValue(string, "id", null);
      if (jsonValue != null && jsonValue.length > 0) {
        if (!this._extraDataRequested) {
          this._externalImageUUID = jsonValue;
          this._extraDataRequested = true;
          if (this._useExtraDataService) {
            ExtraDataManager.requestExtraDataUrl(this);
          } else {
            this.loadExtraData(jsonValue);
          }
        }
        return null;
      }
      let urlValue = this.getJsonValue(string, "w", "url");
      this._url = this.buildThumbnailUrl(urlValue, this._thumbnailPathPrefix);
      return this._url;
    } catch {
      return null;
    }
  }
  getLibraryAssetNameForSprite(graphicAsset, roomObjectSprite) {
    return this._url ?? "";
  }
  buildThumbnailUrl(url, pathPrefix) {
    if (url == null || url.length === 0) return null;
    if (url === ExtraDataManager.STATUS_REJECTED) return url;
    let fullUrl = url;
    if (!fullUrl.startsWith("http")) {
      fullUrl = this._baseUrl + pathPrefix + fullUrl;
    }
    fullUrl = fullUrl.replace(".png", "_small.png");
    if (!fullUrl.includes(".png")) {
      fullUrl += "_small.png";
    }
    return fullUrl;
  }
  getJsonValue(json, key, fallbackKey) {
    let data = JSON.parse(json);
    let value = data[key];
    if ((value == null || value === "") && fallbackKey != null) {
      value = data[fallbackKey];
    }
    return typeof value == "string" ? value : null;
  }
  async loadExtraData(uuid) {
    let response = await fetch(this._extraDataUrl + uuid);
    if (!response.ok) return;
    let text = await response.text();
    if (text.length === 0) return;
    let jsonValue = this.getJsonValue(text, "w", "url");
    this._url = this.buildThumbnailUrl(jsonValue, this._thumbnailPathPrefix);
  }
};
