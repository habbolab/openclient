var RoomWidgetFriendRequestMessage = class extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetFriendRequestMessage");
  }
  static ACCEPT = "RWFRM_ACCEPT";
  static DECLINE = "RWFRM_DECLINE";
  _requestId;
  constructor(type, requestId = 0) {
    super(type);
    this._requestId = requestId;
  }
  get requestId() {
    return this._requestId;
  }
};
