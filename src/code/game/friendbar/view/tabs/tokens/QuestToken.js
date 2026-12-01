var QuestToken = class extends Token {
  static {
    __name(this, "QuestToken");
  }
  constructor(e, t) {
    super(t);
    let r = `\${quests.${t.message}.name}`;
    this.prepare("${friendbar.notify.quest}", r, "message_piece_xml", "friend_bar_event_notification_icon");
  }
};
