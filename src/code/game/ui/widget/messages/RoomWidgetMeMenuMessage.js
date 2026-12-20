var RoomWidgetMeMenuMessage = class extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetMeMenuMessage");
  }
  static WIDGET_MESSAGE_ME_MENU_OPENED = "RWMMM_MESSAGE_ME_MENU_OPENED";
  constructor(type) {
    super(type);
  }
};
