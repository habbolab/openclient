var RoomWidgetZoomToggleMessage = class RoomWidgetZoomToggleMessage extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetZoomToggleMessage");
  }
  static ZOOM_TOGGLE = "RWZTM_ZOOM_TOGGLE";
  constructor() {
    super(RoomWidgetZoomToggleMessage.ZOOM_TOGGLE);
  }
};
