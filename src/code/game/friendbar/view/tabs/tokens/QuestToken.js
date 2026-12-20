var QuestToken = class extends Token {
  static {
    __name(this, "QuestToken");
  }
  constructor(friendEntity, friendNotification) {
    super(friendNotification);
    let questNameKey = `\${quests.${friendNotification.message}.name}`;
    this.prepare("${friendbar.notify.quest}", questNameKey, "message_piece_xml", "friend_bar_event_notification_icon");
  }
};
