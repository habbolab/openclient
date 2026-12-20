var RoomDesktopMouseZoomEnableEvent = class RoomDesktopMouseZoomEnableEvent extends FlashEvent {
  constructor(enabled) {
    super(RoomDesktopMouseZoomEnableEvent.ENABLED);
    this.enabled = enabled;
  }
  static {
    __name(this, "RoomDesktopMouseZoomEnableEvent");
  }
  static ENABLED = "RDMZEE_ENABLED";
};
