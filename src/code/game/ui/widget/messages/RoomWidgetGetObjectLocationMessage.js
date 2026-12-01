var RoomWidgetGetObjectLocationMessage = class extends RoomWidgetMessage {
  constructor(t, r, a) {
    super(t);
    this.objectId = r;
    this.objectType = a;
  }
  static {
    __name(this, "RoomWidgetGetObjectLocationMessage");
  }
  static WIDGET_MESSAGE_GET_GAME_OBJECT_LOCATION = "RWGOI_MESSAGE_GET_GAME_OBJECT_LOCATION";
  static WIDGET_MESSAGE_GET_OBJECT_LOCATION = "RWGOI_MESSAGE_GET_OBJECT_LOCATION";
};
