var RoomWidgetUpdateEvent = class extends FlashEvent {
  static {
    __name(this, "RoomWidgetUpdateEvent");
  }
  static WIDGET_UPDATE_EVENT_TEST = "RWUE_EVENT_TEST";
  constructor(e, t = false, r = false) {
    super(e, t, r);
  }
};
