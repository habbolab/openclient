var FriendBarSelectionEvent = class FriendBarSelectionEvent extends FlashEvent {
  constructor(t, r) {
    super(FriendBarSelectionEvent.FRIEND_SELECTED);
    this.friendId = t;
    this._friendName = r;
  }
  static {
    __name(this, "FriendBarSelectionEvent");
  }
  static FRIEND_SELECTED = "FBVE_FRIEND_SELECTED";
};
