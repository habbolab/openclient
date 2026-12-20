var RoomWidgetUpdateEvent = class extends FlashEvent {
  static {
    __name(this, "RoomWidgetUpdateEvent");
  }
  static WIDGET_UPDATE_EVENT_TEST = "RWUE_EVENT_TEST";
  constructor(type, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
  }
};
