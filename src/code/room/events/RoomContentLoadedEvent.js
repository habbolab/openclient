var RoomContentLoadedEvent = class extends FlashEvent {
  constructor(type, contentType, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
    this._contentType = contentType;
  }
  static {
    __name(this, "RoomContentLoadedEvent");
  }
  static CONTENT_LOAD_CANCEL = "RCLE_CANCEL";
  static CONTENT_LOAD_FAILURE = "RCLE_FAILURE";
  static CONTENT_LOAD_SUCCESS = "RCLE_SUCCESS";
  get contentType() {
    return this._contentType;
  }
};
