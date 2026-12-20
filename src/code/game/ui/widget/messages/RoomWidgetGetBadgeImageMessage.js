var RoomWidgetGetBadgeImageMessage = class RoomWidgetGetBadgeImageMessage extends RoomWidgetMessage {
  constructor(badgeId) {
    super(RoomWidgetGetBadgeImageMessage.WIDGET_MESSAGE_GET_BADGE_IMAGE);
    this.badgeId = badgeId;
  }
  static {
    __name(this, "RoomWidgetGetBadgeImageMessage");
  }
  static WIDGET_MESSAGE_GET_BADGE_IMAGE = "RWGOI_MESSAGE_GET_BADGE_IMAGE";
};
