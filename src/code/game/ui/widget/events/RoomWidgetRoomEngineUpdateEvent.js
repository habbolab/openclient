var RoomWidgetRoomEngineUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(t, roomId, a = false, s = false) {
    super(t, a, s);
    this.roomId = roomId;
  }
  static {
    __name(this, "RoomWidgetRoomEngineUpdateEvent");
  }
  static GAME_MODE = "RWREUE_GAME_MODE";
  static NORMAL_MODE = "RWREUE_NORMAL_MODE";
};
