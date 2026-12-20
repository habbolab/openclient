var RoomObjectRoomUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(type, value) {
    super(null, null);
    this._type = type;
    this._value = value;
  }
  static {
    __name(this, "RoomObjectRoomUpdateMessage");
  }
  static ROOM_WALL_UPDATE = "RORUM_ROOM_WALL_UPDATE";
  static ROOM_FLOOR_UPDATE = "RORUM_ROOM_FLOOR_UPDATE";
  static ROOM_LANDSCAPE_UPDATE = "RORUM_ROOM_LANDSCAPE_UPDATE";
  get type() {
    return this._type;
  }
  get value() {
    return this._value;
  }
};
