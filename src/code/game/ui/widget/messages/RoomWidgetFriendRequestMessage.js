var RoomWidgetFriendRequestMessage = class extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetFriendRequestMessage");
  }
  static ACCEPT = "RWFRM_ACCEPT";
  static DECLINE = "RWFRM_DECLINE";
  _requestId;
  constructor(e, t = 0) {
    super(e);
    this._requestId = t;
  }
  get requestId() {
    return this._requestId;
  }
};
