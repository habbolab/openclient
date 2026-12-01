var FriendBarUpdateEvent = class FriendBarUpdateEvent extends FlashEvent {
  static {
    __name(this, "FriendBarUpdateEvent");
  }
  static FRIEND_LIST_UPDATED = "FBE_UPDATED";
  constructor() {
    super(FriendBarUpdateEvent.FRIEND_LIST_UPDATED, false, false);
  }
};
