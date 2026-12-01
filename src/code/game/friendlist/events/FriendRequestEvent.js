var FriendRequestEvent = class extends FlashEvent {
  static {
    __name(this, "FriendRequestEvent");
  }
  static ACCEPTED = "FRE_ACCEPTED";
  static DECLINED = "FRE_DECLINED";
  _requestId;
  constructor(e, t, r = false, a = false) {
    super(e, r, a);
    this._requestId = t;
  }
  get requestId() {
    return this._requestId;
  }
};
