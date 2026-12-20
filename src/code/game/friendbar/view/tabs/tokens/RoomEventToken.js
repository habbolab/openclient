var RoomEventToken = class extends Token {
  static {
    __name(this, "RoomEventToken");
  }
  constructor(friendEntity, friendNotification) {
    super(friendNotification);
    this.prepare(
      "${friendbar.notify.event}",
      friendNotification.message,
      "message_piece_xml",
      "friend_bar_event_notification_icon",
    );
  }
};
