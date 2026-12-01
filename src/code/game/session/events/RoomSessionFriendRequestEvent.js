var RoomSessionFriendRequestEvent = class RoomSessionFriendRequestEvent extends RoomSessionEvent {
  constructor(t, r, a, s, o = false, d = false) {
    super(RoomSessionFriendRequestEvent.FRIEND_REQUEST, t, o, d);
    this._requestId = r;
    this._userId = a;
    this._userName = s;
  }
  static {
    __name(this, "RoomSessionFriendRequestEvent");
  }
  static FRIEND_REQUEST = "RSFRE_FRIEND_REQUEST";
  get requestId() {
    return this._requestId;
  }
  get userId() {
    return this._userId;
  }
  get userName() {
    return this._userName;
  }
};
