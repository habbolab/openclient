var RoomObjectRoomPlaneVisibilityUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(t, r) {
    super(null, null);
    this._type = t;
    this._visible = r;
  }
  static {
    __name(this, "RoomObjectRoomPlaneVisibilityUpdateMessage");
  }
  static WALL_VISIBILITY = "RORPVUM_WALL_VISIBILITY";
  static FLOOR_VISIBILITY = "RORPVUM_FLOOR_VISIBILITY";
  get type() {
    return this._type;
  }
  get visible() {
    return this._visible;
  }
};
