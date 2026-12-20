var AchievementToken = class extends Token {
  static {
    __name(this, "AchievementToken");
  }
  constructor(friendEntity, friendNotification, localizationManager) {
    super(friendNotification);
    let badgeName = localizationManager.getBadgeName(friendNotification.message);
    this.prepare(
      "${friendbar.notify.achievement}",
      badgeName,
      "message_piece_xml",
      "friend_bar_event_notification_icon",
    );
  }
};
