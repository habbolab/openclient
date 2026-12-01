var RoomWidgetClothingChangeMessage = class extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetClothingChangeMessage");
  }
  static REQUEST_EDITOR = "RWCCM_REQUEST_EDITOR";
  _gender;
  _objectId;
  _objectCategory;
  _roomId;
  constructor(e, t, r, a, s) {
    super(e);
    this._gender = t;
    this._objectId = r;
    this._objectCategory = a;
    this._roomId = s;
  }
  get gender() {
    return this._gender;
  }
  get objectId() {
    return this._objectId;
  }
  get objectCategory() {
    return this._objectCategory;
  }
  get roomId() {
    return this._roomId;
  }
};
