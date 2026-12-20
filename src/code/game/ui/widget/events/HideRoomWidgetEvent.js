var HideRoomWidgetEvent = class HideRoomWidgetEvent extends FlashEvent {
  constructor(widgetType, bubbles = false, cancelable = false) {
    super(HideRoomWidgetEvent.HIDE_ROOM_WIDGET, bubbles, cancelable);
    this.widgetType = widgetType;
  }
  static {
    __name(this, "HideRoomWidgetEvent");
  }
  static HIDE_ROOM_WIDGET = "hrwe_hide_room_widget";
};
