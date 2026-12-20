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
  constructor(furniData) {
    this._id = furniData.itemId;
    this._type = furniData.itemTypeId;
    this._ref = furniData.roomItemId;
    this._category = furniData.category;
    this._groupable = furniData.isGroupable && !furniData.isRented;
    this._tradeable = furniData.isTradeable;
    this._recyclable = furniData.isRecyclable;
    this._sellable = furniData.isSellable;
    this._stuffData = furniData.stuffData;
    this._extra = furniData.extra;
    this._secondsToExpiration = furniData.secondsToExpiration;
    this._expirationTimeStamp = furniData.expirationTimeStamp;
    this._hasRentPeriodStarted = furniData.hasRentPeriodStarted;
    this._creationDay = furniData.creationDay;
    this._creationMonth = furniData.creationMonth;
    this._creationYear = furniData.creationYear;
    this._slotId = furniData.slotId;
    this._songId = furniData.songId;
    this._flatId = furniData.flatId;
    this._isRented = furniData.isRented;
    this._isWallItem = furniData.isWallItem;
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
  set stuffData(stuffData) {
    this._stuffData = stuffData;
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
    let seconds = this._secondsToExpiration - Math.floor((getTimer() - this._expirationTimeStamp) / 1e3);
    if (seconds < 0) {
      seconds = 0;
    }
    return seconds;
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
  set locked(locked) {
    this._locked = locked;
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
  update(furniData) {
    this._type = furniData.itemTypeId;
    this._ref = furniData.roomItemId;
    this._category = furniData.category;
    this._groupable = furniData.isGroupable && !furniData.isRented;
    this._tradeable = furniData.isTradeable;
    this._recyclable = furniData.isRecyclable;
    this._sellable = furniData.isSellable;
    this._stuffData = furniData.stuffData;
    this._extra = furniData.extra;
    this._secondsToExpiration = furniData.secondsToExpiration;
    this._expirationTimeStamp = furniData.expirationTimeStamp;
    this._hasRentPeriodStarted = furniData.hasRentPeriodStarted;
    this._creationDay = furniData.creationDay;
    this._creationMonth = furniData.creationMonth;
    this._creationYear = furniData.creationYear;
    this._slotId = furniData.slotId;
    this._songId = furniData.songId;
    this._flatId = furniData.flatId;
    this._isRented = furniData.isRented;
    this._isWallItem = furniData.isWallItem;
  }
};
