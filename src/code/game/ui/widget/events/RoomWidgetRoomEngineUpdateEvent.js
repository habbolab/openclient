var RoomWidgetRoomEngineUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(type, roomId, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
    this.roomId = roomId;
  }
  static {
    __name(this, "RoomWidgetRoomEngineUpdateEvent");
  }
  static GAME_MODE = "RWREUE_GAME_MODE";
  static NORMAL_MODE = "RWREUE_NORMAL_MODE";
};
