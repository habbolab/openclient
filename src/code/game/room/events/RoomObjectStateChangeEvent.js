var RoomObjectStateChangeEvent = class extends RoomObjectEvent {
  constructor(t, r, a = 0, s = false, o = false) {
    super(t, r, s, o);
    this._param = a;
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
