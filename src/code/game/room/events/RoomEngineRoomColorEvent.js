var RoomEngineRoomColorEvent = class RoomEngineRoomColorEvent extends RoomEngineEvent {
  constructor(t, r, a, s, o = false, d = false, c = false) {
    super(RoomEngineRoomColorEvent.ROOM_COLOR, t, d, c);
    this._color = r;
    this._brightness = a;
    this._bgOnly = s;
    this.dimmerLighting = o;
  }
  static {
    __name(this, "RoomEngineRoomColorEvent");
  }
  static ROOM_COLOR = "REE_ROOM_COLOR";
  get color() {
    return this._color;
  }
  get brightness() {
    return this._brightness;
  }
  get bgOnly() {
    return this._bgOnly;
  }
};
