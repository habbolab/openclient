var FindFriendsNotificationEvent = class FindFriendsNotificationEvent extends FlashEvent {
  constructor(t) {
    super(FindFriendsNotificationEvent.TYPE);
    this.success = t;
  }
  static {
    __name(this, "FindFriendsNotificationEvent");
  }
  static TYPE = "FIND_FRIENDS_RESULT";
};
