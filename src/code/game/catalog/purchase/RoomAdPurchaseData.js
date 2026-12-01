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
  set name(e) {
    this._name = e;
  }
  get description() {
    return this._description;
  }
  set description(e) {
    this._description = e;
  }
  get flatId() {
    return this._flatId;
  }
  set flatId(e) {
    this._flatId = e;
  }
  get offerId() {
    return this._offerId;
  }
  set offerId(e) {
    this._offerId = e;
  }
  get extended() {
    return this._extended;
  }
  set extended(e) {
    this._extended = e;
  }
  get extendedFlatId() {
    return this._extendedFlatId;
  }
  set extendedFlatId(e) {
    this._extendedFlatId = e;
  }
  get roomName() {
    return this._roomName;
  }
  set roomName(e) {
    this._roomName = e;
  }
  get expirationTime() {
    return this._expirationTime;
  }
  set expirationTime(e) {
    this._expirationTime = e;
  }
  get categoryId() {
    return this._categoryId;
  }
  set categoryId(e) {
    this._categoryId = e;
  }
};
