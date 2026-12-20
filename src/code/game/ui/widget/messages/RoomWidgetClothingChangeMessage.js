var RoomWidgetClothingChangeMessage = class extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetClothingChangeMessage");
  }
  static REQUEST_EDITOR = "RWCCM_REQUEST_EDITOR";
  _gender;
  _objectId;
  _objectCategory;
  _roomId;
  constructor(type, gender, objectId, objectCategory, roomId) {
    super(type);
    this._gender = gender;
    this._objectId = objectId;
    this._objectCategory = objectCategory;
    this._roomId = roomId;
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
