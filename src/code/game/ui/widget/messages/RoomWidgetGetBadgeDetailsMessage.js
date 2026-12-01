var RoomWidgetGetBadgeDetailsMessage = class RoomWidgetGetBadgeDetailsMessage extends RoomWidgetMessage {
  constructor(t, r) {
    super(RoomWidgetGetBadgeDetailsMessage.WIDGET_MESSAGE_GET_BADGE_DETAILS);
    this.own = t;
    this.groupId = r;
  }
  static {
    __name(this, "RoomWidgetGetBadgeDetailsMessage");
  }
  static WIDGET_MESSAGE_GET_BADGE_DETAILS = "RWGOI_MESSAGE_GET_BADGE_DETAILS";
};
