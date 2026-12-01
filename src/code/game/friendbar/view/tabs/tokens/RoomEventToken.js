var RoomEventToken = class extends Token {
  static {
    __name(this, "RoomEventToken");
  }
  constructor(e, t) {
    super(t);
    this.prepare("${friendbar.notify.event}", t.message, "message_piece_xml", "friend_bar_event_notification_icon");
  }
};
