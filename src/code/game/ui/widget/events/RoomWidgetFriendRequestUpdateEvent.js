var RoomWidgetFriendRequestUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(t, requestId, userId = 0, userName = null, o = false, d = false) {
    super(t, o, d);
    this.requestId = requestId;
    this.userId = userId;
    this.userName = userName;
  }
  static {
    __name(this, "RoomWidgetFriendRequestUpdateEvent");
  }
  static HIDE_FRIEND_REQUEST = "RWFRUE_HIDE_FRIEND_REQUEST";
  static SHOW_FRIEND_REQUEST = "RWFRUE_SHOW_FRIEND_REQUEST";
};
