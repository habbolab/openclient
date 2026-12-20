var RoomEngineRoomColorEvent = class RoomEngineRoomColorEvent extends RoomEngineEvent {
  constructor(t, color, brightness, bgOnly, dimmerLighting = false, d = false, c = false) {
    super(RoomEngineRoomColorEvent.ROOM_COLOR, t, d, c);
    this._color = color;
    this._brightness = brightness;
    this._bgOnly = bgOnly;
    this.dimmerLighting = dimmerLighting;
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
