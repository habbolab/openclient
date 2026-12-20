var RoomObjectRoomMaskUpdateMessage = class RoomObjectRoomMaskUpdateMessage extends RoomObjectUpdateMessage {
  constructor(
    type,
    maskId,
    maskType = null,
    vector3d = null,
    maskCategory = RoomObjectRoomMaskUpdateMessage.MASK_CATEGORY_WINDOW,
  ) {
    super(null, null);
    this._type = type;
    this._maskId = maskId;
    this._maskType = maskType;
    this._maskCategory = maskCategory;
    this._maskLocation = vector3d != null ? new Vector3d(vector3d.x, vector3d.y, vector3d.z) : null;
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
