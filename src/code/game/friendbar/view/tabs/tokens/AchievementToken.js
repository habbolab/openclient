var AchievementToken = class extends Token {
  static {
    __name(this, "AchievementToken");
  }
  constructor(e, t, r) {
    super(t);
    let a = r.getBadgeName(t.message);
    this.prepare("${friendbar.notify.achievement}", a, "message_piece_xml", "friend_bar_event_notification_icon");
  }
};
