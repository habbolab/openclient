var RoomWidgetGetBadgeDetailsMessage = class RoomWidgetGetBadgeDetailsMessage extends RoomWidgetMessage {
  constructor(own, groupId) {
    super(RoomWidgetGetBadgeDetailsMessage.WIDGET_MESSAGE_GET_BADGE_DETAILS);
    this.own = own;
    this.groupId = groupId;
  }
  static {
    __name(this, "RoomWidgetGetBadgeDetailsMessage");
  }
  static WIDGET_MESSAGE_GET_BADGE_DETAILS = "RWGOI_MESSAGE_GET_BADGE_DETAILS";
};
