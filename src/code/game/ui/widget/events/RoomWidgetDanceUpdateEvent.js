var RoomWidgetDanceUpdateEvent = class RoomWidgetDanceUpdateEvent extends RoomWidgetUpdateEvent {
  constructor(style, bubbles = false, cancelable = false) {
    super(RoomWidgetDanceUpdateEvent.UPDATE_DANCE, bubbles, cancelable);
    this.style = style;
  }
  static {
    __name(this, "RoomWidgetDanceUpdateEvent");
  }
  static UPDATE_DANCE = "RWUE_DANCE";
};
