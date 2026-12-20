var RoomWidgetFriendRequestMessage = class extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetFriendRequestMessage");
  }
  static ACCEPT = "RWFRM_ACCEPT";
  static DECLINE = "RWFRM_DECLINE";
  _requestId;
  constructor(e, requestId = 0) {
    super(e);
    this._requestId = requestId;
  }
  get requestId() {
    return this._requestId;
  }
};
