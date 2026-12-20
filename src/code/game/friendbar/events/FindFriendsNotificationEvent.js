var FindFriendsNotificationEvent = class FindFriendsNotificationEvent extends FlashEvent {
  constructor(success) {
    super(FindFriendsNotificationEvent.TYPE);
    this.success = success;
  }
  static {
    __name(this, "FindFriendsNotificationEvent");
  }
  static TYPE = "FIND_FRIENDS_RESULT";
};
