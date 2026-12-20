var RoomWidgetMiniMailUpdateEvent = class extends RoomWidgetUpdateEvent {
  static {
    __name(this, "RoomWidgetMiniMailUpdateEvent");
  }
  static NEW_MESSAGE_NOTIFICATION = "RWMMUE_new_mini_mail";
  static UNREAD_MINI_MAIL = "RWMMUE_unread_mini_mail";
  constructor(type, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
  }
};
