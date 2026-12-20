var QuestToken = class extends Token {
  static {
    __name(this, "QuestToken");
  }
  constructor(friendEntity, friendNotification) {
    super(friendNotification);
    let r = `\${quests.${friendNotification.message}.name}`;
    this.prepare("${friendbar.notify.quest}", r, "message_piece_xml", "friend_bar_event_notification_icon");
  }
};
