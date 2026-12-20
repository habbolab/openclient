var FriendRequestEvent = class extends FlashEvent {
  static {
    __name(this, "FriendRequestEvent");
  }
  static ACCEPTED = "FRE_ACCEPTED";
  static DECLINED = "FRE_DECLINED";
  _requestId;
  constructor(type, requestId, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
    this._requestId = requestId;
  }
  get requestId() {
    return this._requestId;
  }
};
