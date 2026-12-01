var HideRoomWidgetEvent = class HideRoomWidgetEvent extends FlashEvent {
  constructor(t, r = false, a = false) {
    super(HideRoomWidgetEvent.HIDE_ROOM_WIDGET, r, a);
    this.widgetType = t;
  }
  static {
    __name(this, "HideRoomWidgetEvent");
  }
  static HIDE_ROOM_WIDGET = "hrwe_hide_room_widget";
};
