var RoomWidgetDanceUpdateEvent = class RoomWidgetDanceUpdateEvent extends RoomWidgetUpdateEvent {
  constructor(style, r = false, a = false) {
    super(RoomWidgetDanceUpdateEvent.UPDATE_DANCE, r, a);
    this.style = style;
  }
  static {
    __name(this, "RoomWidgetDanceUpdateEvent");
  }
  static UPDATE_DANCE = "RWUE_DANCE";
};
