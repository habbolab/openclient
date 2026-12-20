var HideRoomWidgetEvent = class HideRoomWidgetEvent extends FlashEvent {
  constructor(widgetType, r = false, a = false) {
    super(HideRoomWidgetEvent.HIDE_ROOM_WIDGET, r, a);
    this.widgetType = widgetType;
  }
  static {
    __name(this, "HideRoomWidgetEvent");
  }
  static HIDE_ROOM_WIDGET = "hrwe_hide_room_widget";
};
