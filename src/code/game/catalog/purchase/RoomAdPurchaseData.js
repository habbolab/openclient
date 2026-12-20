var RoomAdPurchaseData = class {
  static {
    __name(this, "RoomAdPurchaseData");
  }
  _name = null;
  _description = "";
  _flatId = 0;
  _offerId = 0;
  _extended = false;
  _extendedFlatId = -1;
  _roomName = null;
  _expirationTime = null;
  _categoryId = -1;
  clear() {
    this._name = null;
    this._description = "";
    this._flatId = 0;
    this._extended = false;
    this._roomName = null;
    this._extendedFlatId = -1;
    this._categoryId = -1;
  }
  get name() {
    return this._name;
  }
  set name(name) {
    this._name = name;
  }
  get description() {
    return this._description;
  }
  set description(description) {
    this._description = description;
  }
  get flatId() {
    return this._flatId;
  }
  set flatId(flatId) {
    this._flatId = flatId;
  }
  get offerId() {
    return this._offerId;
  }
  set offerId(offerId) {
    this._offerId = offerId;
  }
  get extended() {
    return this._extended;
  }
  set extended(extended) {
    this._extended = extended;
  }
  get extendedFlatId() {
    return this._extendedFlatId;
  }
  set extendedFlatId(extendedFlatId) {
    this._extendedFlatId = extendedFlatId;
  }
  get roomName() {
    return this._roomName;
  }
  set roomName(roomName) {
    this._roomName = roomName;
  }
  get expirationTime() {
    return this._expirationTime;
  }
  set expirationTime(expirationTime) {
    this._expirationTime = expirationTime;
  }
  get categoryId() {
    return this._categoryId;
  }
  set categoryId(categoryId) {
    this._categoryId = categoryId;
  }
};
