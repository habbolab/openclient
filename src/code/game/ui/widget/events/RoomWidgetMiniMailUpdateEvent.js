var RoomWidgetMiniMailUpdateEvent = class extends RoomWidgetUpdateEvent {
  static {
    __name(this, "RoomWidgetMiniMailUpdateEvent");
  }
  static NEW_MESSAGE_NOTIFICATION = "RWMMUE_new_mini_mail";
  static UNREAD_MINI_MAIL = "RWMMUE_unread_mini_mail";
  constructor(e, t = false, r = false) {
    super(e, t, r);
  }
};
