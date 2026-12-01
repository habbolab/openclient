var RoomWidgetFloodControlEvent = class RoomWidgetFloodControlEvent extends RoomWidgetUpdateEvent {
  constructor(t) {
    super(RoomWidgetFloodControlEvent.FLOOD_CONTROL, false, false);
    this.seconds = t;
  }
  static {
    __name(this, "RoomWidgetFloodControlEvent");
  }
  static FLOOD_CONTROL = "RWFCE_FLOOD_CONTROL";
};
