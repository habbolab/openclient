var AdEvent = class extends FlashEvent {
  constructor(type, roomId, image, imageUrl, clickUrl, adWarningL, adWarningR, objectId = -1, objectCategory = -1) {
    super(type, false, false);
    this._roomId = roomId;
    this._image = image;
    this._imageUrl = imageUrl;
    this._clickUrl = clickUrl;
    this._adWarningL = adWarningL;
    this._adWarningR = adWarningR;
    this._objectId = objectId;
    this._objectCategory = objectCategory;
  }
  static {
    __name(this, "AdEvent");
  }
  static ROOM_AD_IMAGE_LOADED = "AE_ROOM_AD_IMAGE_LOADED";
  static ROOM_AD_IMAGE_LOADING_FAILED = "AE_ROOM_AD_IMAGE_LOADING_FAILED";
  static ROOM_AD_SHOW = "AE_ROOM_AD_SHOW";
  get roomId() {
    return this._roomId;
  }
  get image() {
    return this._image;
  }
  get imageUrl() {
    return this._imageUrl;
  }
  get clickUrl() {
    return this._clickUrl;
  }
  get adWarningL() {
    return this._adWarningL;
  }
  get adWarningR() {
    return this._adWarningR;
  }
  get objectId() {
    return this._objectId;
  }
  get objectCategory() {
    return this._objectCategory;
  }
};
