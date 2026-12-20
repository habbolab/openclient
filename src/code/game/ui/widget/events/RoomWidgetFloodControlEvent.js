var RoomWidgetFloodControlEvent = class RoomWidgetFloodControlEvent extends RoomWidgetUpdateEvent {
  constructor(seconds) {
    super(RoomWidgetFloodControlEvent.FLOOD_CONTROL, false, false);
    this.seconds = seconds;
  }
  static {
    __name(this, "RoomWidgetFloodControlEvent");
  }
  static FLOOD_CONTROL = "RWFCE_FLOOD_CONTROL";
};
