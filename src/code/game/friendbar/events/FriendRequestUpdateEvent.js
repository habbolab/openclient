var FriendRequestUpdateEvent = class FriendRequestUpdateEvent extends FlashEvent {
  static {
    __name(this, "FriendRequestUpdateEvent");
  }
  static FRIEND_REQUEST_UPDATE = "FBE_REQUESTS";
  constructor() {
    super(FriendRequestUpdateEvent.FRIEND_REQUEST_UPDATE, false, false);
  }
};
