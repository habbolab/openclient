var NotificationEvent = class NotificationEvent extends FlashEvent {
  constructor(t, r) {
    super(NotificationEvent.FRIEND_NOTIFICATION_EVENT);
    this.friendId = t;
    this.notification = r;
  }
  static {
    __name(this, "NotificationEvent");
  }
  static FRIEND_NOTIFICATION_EVENT = "FBE_NOTIFICATION_EVENT";
};
