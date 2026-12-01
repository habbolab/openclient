var RoomWidgetShowPlaceholderEvent = class extends RoomWidgetUpdateEvent {
  static {
    __name(this, "RoomWidgetShowPlaceholderEvent");
  }
  static SHOW_PLACEHOLDER = "RWSPE_SHOW_PLACEHOLDER";
  constructor(e, t = false, r = false) {
    super(e, t, r);
  }
};
