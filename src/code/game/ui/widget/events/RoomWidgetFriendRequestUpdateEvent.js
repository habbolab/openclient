var RoomWidgetFriendRequestUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(t, r, a = 0, s = null, o = false, d = false) {
    super(t, o, d);
    this.requestId = r;
    this.userId = a;
    this.userName = s;
  }
  static {
    __name(this, "RoomWidgetFriendRequestUpdateEvent");
  }
  static HIDE_FRIEND_REQUEST = "RWFRUE_HIDE_FRIEND_REQUEST";
  static SHOW_FRIEND_REQUEST = "RWFRUE_SHOW_FRIEND_REQUEST";
};
