var AdImageRequest = class {
  constructor(roomId, imageURL = null, clickURL = null, objectId = -1, objectCategory = -1) {
    this._roomId = roomId;
    this._imageURL = imageURL;
    this._clickURL = clickURL;
    this._objectId = objectId;
    this._objectCategory = objectCategory;
  }
  static {
    __name(this, "AdImageRequest");
  }
  get roomId() {
    return this._roomId;
  }
  get objectId() {
    return this._objectId;
  }
  get objectCategory() {
    return this._objectCategory;
  }
  get imageURL() {
    return this._imageURL ?? "";
  }
  get clickURL() {
    return this._clickURL ?? "";
  }
};
