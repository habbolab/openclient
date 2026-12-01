var RoomWidgetGetBadgeImageMessage = class RoomWidgetGetBadgeImageMessage extends RoomWidgetMessage {
  constructor(t) {
    super(RoomWidgetGetBadgeImageMessage.WIDGET_MESSAGE_GET_BADGE_IMAGE);
    this.badgeId = t;
  }
  static {
    __name(this, "RoomWidgetGetBadgeImageMessage");
  }
  static WIDGET_MESSAGE_GET_BADGE_IMAGE = "RWGOI_MESSAGE_GET_BADGE_IMAGE";
};
