var ItemDataStructure = class {
  static {
    __name(this, "ItemDataStructure");
  }
  _category;
  _creationDay;
  _creationMonth;
  _creationYear;
  _expirationTimeStamp;
  _extra;
  _flatId;
  _hasRentPeriodStarted;
  _isGroupable;
  _isRented;
  _isWallItem;
  _itemId;
  _itemType;
  _itemTypeId;
  _roomItemId;
  _secondsToExpiration;
  _stuffData;
  constructor(wrapper) {
    this._itemId = wrapper.readInteger();
    this._itemType = wrapper.readString().toUpperCase();
    this._roomItemId = wrapper.readInteger();
    this._itemTypeId = wrapper.readInteger();
    this._category = wrapper.readInteger();
    this._isGroupable = wrapper.readBoolean();
    this._stuffData = ObjectDataParser.parseStuffData(wrapper);
    this._secondsToExpiration = -1;
    this._expirationTimeStamp = Date.now();
    this._hasRentPeriodStarted = false;
    this._creationDay = wrapper.readInteger();
    this._creationMonth = wrapper.readInteger();
    this._creationYear = wrapper.readInteger();
    this._extra = this._itemType === "S" ? wrapper.readInteger() : -1;
    this._flatId = -1;
    this._isRented = false;
    this._isWallItem = this._itemType === "I";
  }
  get itemId() {
    return this._itemId;
  }
  get itemType() {
    return this._itemType;
  }
  get roomItemId() {
    return this._roomItemId;
  }
  get itemTypeId() {
    return this._itemTypeId;
  }
  get category() {
    return this._category;
  }
  get stuffData() {
    return this._stuffData;
  }
  get extra() {
    return this._extra;
  }
  get secondsToExpiration() {
    return this._secondsToExpiration;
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
  get isGroupable() {
    return this._isGroupable;
  }
  get songId() {
    return this._extra;
  }
  get flatId() {
    return this._flatId;
  }
  get isRented() {
    return this._isRented;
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
  get isRecyclable() {
    return true;
  }
  get isTradeable() {
    return true;
  }
  get isSellable() {
    return true;
  }
  get slotId() {
    return null;
  }
  get isExternalImageFurni() {
    return this._itemType.indexOf("external_image") !== -1;
  }
};
