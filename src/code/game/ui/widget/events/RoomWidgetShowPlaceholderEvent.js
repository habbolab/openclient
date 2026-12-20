var RoomWidgetShowPlaceholderEvent = class extends RoomWidgetUpdateEvent {
  static {
    __name(this, "RoomWidgetShowPlaceholderEvent");
  }
  static SHOW_PLACEHOLDER = "RWSPE_SHOW_PLACEHOLDER";
  constructor(type, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
  }
};
