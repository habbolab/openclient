var RoomWidgetDanceUpdateEvent = class RoomWidgetDanceUpdateEvent extends RoomWidgetUpdateEvent {
  constructor(t, r = false, a = false) {
    super(RoomWidgetDanceUpdateEvent.UPDATE_DANCE, r, a);
    this.style = t;
  }
  static {
    __name(this, "RoomWidgetDanceUpdateEvent");
  }
  static UPDATE_DANCE = "RWUE_DANCE";
};
