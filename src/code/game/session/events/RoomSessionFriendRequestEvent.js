var RoomSessionFriendRequestEvent = class RoomSessionFriendRequestEvent extends RoomSessionEvent {
  constructor(roomSession, requestId, userId, userName, openLandingPage = false, bubbles = false) {
    super(RoomSessionFriendRequestEvent.FRIEND_REQUEST, roomSession, openLandingPage, bubbles);
    this._requestId = requestId;
    this._userId = userId;
    this._userName = userName;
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
