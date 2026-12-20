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
  parse(wrapper) {
    return wrapper
      ? ((this._itemType = wrapper.readString()),
        (this._classId = wrapper.readInteger()),
        (this._productCode = wrapper.readString()),
        (this._placedItemId = wrapper.readInteger()),
        (this._placedItemType = wrapper.readString()),
        (this._placedInRoom = wrapper.readBoolean()),
        (this._petFigureString = wrapper.readString()),
        true)
      : false;
  }
};
