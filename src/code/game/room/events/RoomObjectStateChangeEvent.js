var RoomObjectStateChangeEvent = class extends RoomObjectEvent {
  constructor(t, roomObject, param = 0, s = false, o = false) {
    super(t, roomObject, s, o);
    this._param = param;
  }
  static {
    __name(this, "RoomObjectStateChangeEvent");
  }
  static ROOM_OBJECT_STATE_CHANGE = "ROSCE_STATE_CHANGE";
  static ROOM_OBJECT_STATE_RANDOM = "ROSCE_STATE_RANDOM";
  get param() {
    return this._param;
  }
};
