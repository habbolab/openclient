var RoomObjectStateChangeEvent = class extends RoomObjectEvent {
  constructor(type, roomObject, param = 0, bubbles = false, cancelable = false) {
    super(type, roomObject, bubbles, cancelable);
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
