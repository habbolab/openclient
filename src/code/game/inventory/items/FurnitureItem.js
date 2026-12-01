var FurnitureItem = class {
  static {
    __name(this, "FurnitureItem");
  }
  _expirationTimeStamp;
  _isWallItem;
  _songId;
  _locked = false;
  _id;
  _ref;
  _category;
  _type;
  _stuffData;
  _extra;
  _recyclable;
  _tradeable;
  _groupable;
  _sellable;
  _secondsToExpiration;
  _hasRentPeriodStarted;
  _creationDay;
  _creationMonth;
  _creationYear;
  _slotId;
  _isRented;
  _flatId;
  constructor(e) {
    this._id = e.itemId;
    this._type = e.itemTypeId;
    this._ref = e.roomItemId;
    this._category = e.category;
    this._groupable = e.isGroupable && !e.isRented;
    this._tradeable = e.isTradeable;
    this._recyclable = e.isRecyclable;
    this._sellable = e.isSellable;
    this._stuffData = e.stuffData;
    this._extra = e.extra;
    this._secondsToExpiration = e.secondsToExpiration;
    this._expirationTimeStamp = e.expirationTimeStamp;
    this._hasRentPeriodStarted = e.hasRentPeriodStarted;
    this._creationDay = e.creationDay;
    this._creationMonth = e.creationMonth;
    this._creationYear = e.creationYear;
    this._slotId = e.slotId;
    this._songId = e.songId;
    this._flatId = e.flatId;
    this._isRented = e.isRented;
    this._isWallItem = e.isWallItem;
  }
  get isRented() {
    return this._isRented;
  }
  get id() {
    return this._id;
  }
  get ref() {
    return this._ref;
  }
  get category() {
    return this._category;
  }
  get type() {
    return this._type;
  }
  get stuffData() {
    return this._stuffData;
  }
  set stuffData(e) {
    this._stuffData = e;
  }
  get extra() {
    return this._extra;
  }
  get recyclable() {
    return this._recyclable;
  }
  get tradeable() {
    return this._tradeable;
  }
  get groupable() {
    return this._groupable;
  }
  get sellable() {
    return this._sellable;
  }
  get secondsToExpiration() {
    if (this._secondsToExpiration === -1) return -1;
    if (!this._hasRentPeriodStarted) return this._secondsToExpiration;
    let e = this._secondsToExpiration - Math.floor((getTimer() - this._expirationTimeStamp) / 1e3);
    if (e < 0) {
      e = 0;
    }
    return e;
  }
  get creationDay() {
    return this._creationDay;
  }
  get creationMonth() {
    return this._creationMonth;
  }
  get creationYear() {
    return this._creationYear;
  }
  get slotId() {
    return this._slotId;
  }
  get songId() {
    return this._songId;
  }
  get locked() {
    return this._locked;
  }
  set locked(e) {
    this._locked = e;
  }
  get flatId() {
    return this._flatId;
  }
  get isWallItem() {
    return this._isWallItem;
  }
  get hasRentPeriodStarted() {
    return this._hasRentPeriodStarted;
  }
  get expirationTimeStamp() {
    return this._expirationTimeStamp;
  }
  update(e) {
    this._type = e.itemTypeId;
    this._ref = e.roomItemId;
    this._category = e.category;
    this._groupable = e.isGroupable && !e.isRented;
    this._tradeable = e.isTradeable;
    this._recyclable = e.isRecyclable;
    this._sellable = e.isSellable;
    this._stuffData = e.stuffData;
    this._extra = e.extra;
    this._secondsToExpiration = e.secondsToExpiration;
    this._expirationTimeStamp = e.expirationTimeStamp;
    this._hasRentPeriodStarted = e.hasRentPeriodStarted;
    this._creationDay = e.creationDay;
    this._creationMonth = e.creationMonth;
    this._creationYear = e.creationYear;
    this._slotId = e.slotId;
    this._songId = e.songId;
    this._flatId = e.flatId;
    this._isRented = e.isRented;
    this._isWallItem = e.isWallItem;
  }
};
