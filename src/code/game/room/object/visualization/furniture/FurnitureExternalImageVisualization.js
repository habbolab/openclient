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
  getImage(e, t) {
    if (this.assetCollection == null) return new BitmapData(1, 1, true, 0);
    let r = this.getFullThumbnailAssetName(t, 32);
    if (this.assetCollection.getAsset(r) == null && this.object != null) {
      r = `${this.object.getType()}_icon_a`;
    }
    let content = this.assetCollection.getAsset(r)?.asset?.content;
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
      let jsonValue2 = this.getJsonValue(string, "w", "url");
      this._url = this.buildThumbnailUrl(jsonValue2, this._thumbnailPathPrefix);
      return this._url;
    } catch {
      return null;
    }
  }
  getLibraryAssetNameForSprite(graphicAsset, roomObjectSprite) {
    return this._url ?? "";
  }
  buildThumbnailUrl(e, t) {
    if (e == null || e.length === 0) return null;
    if (e === ExtraDataManager.STATUS_REJECTED) return e;
    let r = e;
    if (!r.startsWith("http")) {
      r = this._baseUrl + t + r;
    }
    r = r.replace(".png", "_small.png");
    if (!r.includes(".png")) {
      r += "_small.png";
    }
    return r;
  }
  getJsonValue(e, t, r) {
    let a = JSON.parse(e);
    let s = a[t];
    if ((s == null || s === "") && r != null) {
      s = a[r];
    }
    return typeof s == "string" ? s : null;
  }
  async loadExtraData(e) {
    let t = await fetch(this._extraDataUrl + e);
    if (!t.ok) return;
    let r = await t.text();
    if (r.length === 0) return;
    let jsonValue = this.getJsonValue(r, "w", "url");
    this._url = this.buildThumbnailUrl(jsonValue, this._thumbnailPathPrefix);
  }
};
