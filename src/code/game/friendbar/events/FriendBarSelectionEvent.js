var FriendBarSelectionEvent = class FriendBarSelectionEvent extends FlashEvent {
  constructor(friendId, friendName) {
    super(FriendBarSelectionEvent.FRIEND_SELECTED);
    this.friendId = friendId;
    this._friendName = friendName;
  }
  static {
    __name(this, "FriendBarSelectionEvent");
  }
  static FRIEND_SELECTED = "FBVE_FRIEND_SELECTED";
};
