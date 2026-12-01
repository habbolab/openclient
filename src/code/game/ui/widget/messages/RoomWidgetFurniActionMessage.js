var RoomWidgetFurniActionMessage = class extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetFurniActionMessage");
  }
  static LABEL_SETTINGS = "RWFAM_LABEL_SETTINGS";
  static RECOLOR = "RWFAM_RECOLOR";
  static EJECT = "RWFAM_EJECT";
  static MOVE = "RWFAM_MOVE";
  static PICKUP = "RWFAM_PICKUP";
  static ROTATE = "RWFUAM_ROTATE";
  static SAVE_STUFF_DATA = "RWFAM_SAVE_STUFF_DATA";
  static USE = "RWFAM_USE";
  static WIRED_INSPECT = "RWFAM_WIRED_INSPECT";
  _furniId;
  _furniCategory;
  _offerId;
  _objectData;
  constructor(e, t, r, a = -1, s = null) {
    super(e);
    this._furniId = t;
    this._furniCategory = r;
    this._offerId = a;
    this._objectData = s;
  }
  get furniId() {
    return this._furniId;
  }
  get furniCategory() {
    return this._furniCategory;
  }
  get objectData() {
    return this._objectData;
  }
  get offerId() {
    return this._offerId;
  }
};
