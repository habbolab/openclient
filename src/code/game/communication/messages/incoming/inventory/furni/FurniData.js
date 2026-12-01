var FurniData = class FurniData {
  static {
    __name(this, "FurniData");
  }
  static WALL_ITEM_TYPE = "I";
  static FLOOR_ITEM_TYPE = "S";
  _itemId;
  _itemType;
  _roomItemId;
  _itemTypeId;
  _category;
  _stuffData;
  _isGroupable;
  _isRecyclable;
  _isTradeable;
  _isSellable;
  _secondsToExpiration;
  _extra = 0;
  _flatId;
  _isWallItem;
  _hasRentPeriodStarted;
  _expirationTimeStamp;
  _isRented;
  _slotId = "";
  _songId = -1;
  constructor(e) {
    this._itemId = e.readInteger();
    this._itemType = e.readString();
    this._roomItemId = e.readInteger();
    this._itemTypeId = e.readInteger();
    this._category = e.readInteger();
    this._stuffData = ObjectDataParser.parseStuffData(e);
    this._isRecyclable = e.readBoolean();
    this._isTradeable = e.readBoolean();
    this._isGroupable = e.readBoolean();
    this._isSellable = e.readBoolean();
    this._secondsToExpiration = e.readInteger();
    this._expirationTimeStamp = Date.now();
    if (this.secondsToExpiration > -1) {
      this._isRented = true;
    } else {
      this._isRented = false;
      this._secondsToExpiration = -1;
    }
    this._hasRentPeriodStarted = e.readBoolean();
    this._flatId = e.readInteger();
    this._isWallItem = this._itemType === FurniData.WALL_ITEM_TYPE;
    if (this._itemType === FurniData.FLOOR_ITEM_TYPE) {
      this._slotId = e.readString();
      this._extra = e.readInteger();
    }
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
  get isGroupable() {
    return this._isGroupable;
  }
  get isRecyclable() {
    return this._isRecyclable;
  }
  get isTradeable() {
    return this._isTradeable;
  }
  get isSellable() {
    return this._isSellable;
  }
  get secondsToExpiration() {
    return this._secondsToExpiration;
  }
  get flatId() {
    return this._flatId;
  }
  get slotId() {
    return this._slotId;
  }
  get songId() {
    return this._songId;
  }
  get extra() {
    return this._extra;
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
  get creationDay() {
    return 0;
  }
  get creationMonth() {
    return 0;
  }
  get creationYear() {
    return 0;
  }
  get isExternalImageFurni() {
    return this._itemType.indexOf("external_image") !== -1;
  }
};
