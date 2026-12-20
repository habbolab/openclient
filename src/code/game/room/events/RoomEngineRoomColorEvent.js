var RoomEngineRoomColorEvent = class RoomEngineRoomColorEvent extends RoomEngineEvent {
  constructor(roomId, color, brightness, bgOnly, dimmerLighting = false, bubbles = false, cancelable = false) {
    super(RoomEngineRoomColorEvent.ROOM_COLOR, roomId, bubbles, cancelable);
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
