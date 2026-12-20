var RoomObjectRoomPlanePropertyUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(type, value) {
    super(null, null);
    this._type = type;
    this._value = value;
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
