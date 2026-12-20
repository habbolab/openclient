var NotificationEvent = class NotificationEvent extends FlashEvent {
  constructor(friendId, notification) {
    super(NotificationEvent.FRIEND_NOTIFICATION_EVENT);
    this.friendId = friendId;
    this.notification = notification;
  }
  static {
    __name(this, "NotificationEvent");
  }
  static FRIEND_NOTIFICATION_EVENT = "FBE_NOTIFICATION_EVENT";
};
