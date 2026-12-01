var RoomObjectRoomUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(t, r) {
    super(null, null);
    this._type = t;
    this._value = r;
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
