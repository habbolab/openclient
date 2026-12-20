var GameToken = class extends Token {
  static {
    __name(this, "GameToken");
  }
  constructor(friendEntity, friendNotification) {
    super(friendNotification);
    let gameNameKey = `\${gamecenter.${friendNotification.message}.name}`;
    this.prepare(
      "${friendbar.notify.game}",
      gameNameKey,
      "message_piece_xml",
      "game_center_snowball_notification_icon",
    );
  }
};
