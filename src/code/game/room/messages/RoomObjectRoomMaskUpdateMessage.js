var RoomObjectRoomMaskUpdateMessage = class RoomObjectRoomMaskUpdateMessage extends RoomObjectUpdateMessage {
  constructor(t, r, a = null, s = null, o = RoomObjectRoomMaskUpdateMessage.MASK_CATEGORY_WINDOW) {
    super(null, null);
    this._type = t;
    this._maskId = r;
    this._maskType = a;
    this._maskCategory = o;
    this._maskLocation = s != null ? new Vector3d(s.x, s.y, s.z) : null;
  }
  static {
    __name(this, "RoomObjectRoomMaskUpdateMessage");
  }
  static ADD_MASK = "RORMUM_ADD_MASK";
  static REMOVE_MASK = "RORMUM_REMOVE_MASK";
  static MASK_TYPE_DOOR = "door";
  static MASK_CATEGORY_WINDOW = "window";
  static MASK_CATEGORY_HOLE = "hole";
  _maskLocation;
  get type() {
    return this._type;
  }
  get maskId() {
    return this._maskId;
  }
  get maskType() {
    return this._maskType;
  }
  get maskLocation() {
    return this._maskLocation;
  }
  get maskCategory() {
    return this._maskCategory;
  }
};
