var RoomObjectRoomPlanePropertyUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(t, r) {
    super(null, null);
    this._type = t;
    this._value = r;
  }
  static {
    __name(this, "RoomObjectRoomPlanePropertyUpdateMessage");
  }
  static WALL_THICKNESS = "RORPPUM_WALL_THICKNESS";
  static FLOOR_THICKNESS = "RORPVUM_FLOOR_THICKNESS";
  get type() {
    return this._type;
  }
  get value() {
    return this._value;
  }
};
