var RoomWidgetGetObjectLocationMessage = class extends RoomWidgetMessage {
  constructor(type, objectId, objectType) {
    super(type);
    this.objectId = objectId;
    this.objectType = objectType;
  }
  static {
    __name(this, "RoomWidgetGetObjectLocationMessage");
  }
  static WIDGET_MESSAGE_GET_GAME_OBJECT_LOCATION = "RWGOI_MESSAGE_GET_GAME_OBJECT_LOCATION";
  static WIDGET_MESSAGE_GET_OBJECT_LOCATION = "RWGOI_MESSAGE_GET_OBJECT_LOCATION";
};
