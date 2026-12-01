var AdEvent = class extends FlashEvent {
  constructor(t, r, a, s, o, d, c, f = -1, l = -1) {
    super(t, false, false);
    this._roomId = r;
    this._image = a;
    this._imageUrl = s;
    this._clickUrl = o;
    this._adWarningL = d;
    this._adWarningR = c;
    this._objectId = f;
    this._objectCategory = l;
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
