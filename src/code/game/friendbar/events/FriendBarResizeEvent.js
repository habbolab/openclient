var FriendBarResizeEvent = class FriendBarResizeEvent extends FlashEvent {
  static {
    __name(this, "FriendBarResizeEvent");
  }
  static FRIENDBAR_RESIZE_EVENT = "FBE_BAR_RESIZE_EVENT";
  constructor() {
    super(FriendBarResizeEvent.FRIENDBAR_RESIZE_EVENT);
  }
};
