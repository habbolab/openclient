var RoomWidgetRoomEngineUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(t, r, a = false, s = false) {
    super(t, a, s);
    this.roomId = r;
  }
  static {
    __name(this, "RoomWidgetRoomEngineUpdateEvent");
  }
  static GAME_MODE = "RWREUE_GAME_MODE";
  static NORMAL_MODE = "RWREUE_NORMAL_MODE";
};
