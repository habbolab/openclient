var FriendRequestEvent = class extends FlashEvent {
  static {
    __name(this, "FriendRequestEvent");
  }
  static ACCEPTED = "FRE_ACCEPTED";
  static DECLINED = "FRE_DECLINED";
  _requestId;
  constructor(e, requestId, r = false, a = false) {
    super(e, r, a);
    this._requestId = requestId;
  }
  get requestId() {
    return this._requestId;
  }
};
