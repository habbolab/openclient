var RoomWidgetNavigateToRoomMessage = class extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetNavigateToRoomMessage");
  }
  static WIDGET_MESSAGE_NAVIGATE_HOME = "RWGOI_MESSAGE_NAVIGATE_HOME";
  static WIDGET_MESSAGE_NAVIGATE_TO_ROOM = "RWGOI_MESSAGE_NAVIGATE_TO_ROOM";
  _roomId;
  constructor(e, t = -1) {
    super(e);
    this._roomId = t;
  }
  get roomId() {
    return this._roomId;
  }
};
