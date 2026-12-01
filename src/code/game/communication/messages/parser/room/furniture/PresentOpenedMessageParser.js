var PresentOpenedMessageParser = class {
  static {
    __name(this, "PresentOpenedMessageParser");
  }
  _itemType = "";
  _classId = 0;
  _productCode = "";
  _placedItemId = 0;
  _placedItemType = "";
  _placedInRoom = false;
  _petFigureString = "";
  get itemType() {
    return this._itemType;
  }
  get classId() {
    return this._classId;
  }
  get productCode() {
    return this._productCode;
  }
  get placedItemId() {
    return this._placedItemId;
  }
  get placedItemType() {
    return this._placedItemType;
  }
  get placedInRoom() {
    return this._placedInRoom;
  }
  get petFigureString() {
    return this._petFigureString;
  }
  flush() {
    this._itemType = "";
    this._classId = 0;
    this._productCode = "";
    return true;
  }
  parse(e) {
    return e
      ? ((this._itemType = e.readString()),
        (this._classId = e.readInteger()),
        (this._productCode = e.readString()),
        (this._placedItemId = e.readInteger()),
        (this._placedItemType = e.readString()),
        (this._placedInRoom = e.readBoolean()),
        (this._petFigureString = e.readString()),
        true)
      : false;
  }
};
