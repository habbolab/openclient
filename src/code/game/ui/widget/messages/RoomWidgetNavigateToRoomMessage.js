var RoomWidgetNavigateToRoomMessage = class extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetNavigateToRoomMessage");
  }
  static WIDGET_MESSAGE_NAVIGATE_HOME = "RWGOI_MESSAGE_NAVIGATE_HOME";
  static WIDGET_MESSAGE_NAVIGATE_TO_ROOM = "RWGOI_MESSAGE_NAVIGATE_TO_ROOM";
  _roomId;
  constructor(type, roomId = -1) {
    super(type);
    this._roomId = roomId;
  }
  get roomId() {
    return this._roomId;
  }
};
