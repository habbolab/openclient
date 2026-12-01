var RoomDesktopMouseZoomEnableEvent = class RoomDesktopMouseZoomEnableEvent extends FlashEvent {
  constructor(t) {
    super(RoomDesktopMouseZoomEnableEvent.ENABLED);
    this.enabled = t;
  }
  static {
    __name(this, "RoomDesktopMouseZoomEnableEvent");
  }
  static ENABLED = "RDMZEE_ENABLED";
};
