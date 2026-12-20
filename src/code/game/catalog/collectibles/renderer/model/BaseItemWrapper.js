var BaseItemWrapper = class {
  constructor(baseItem) {
    this._baseItem = baseItem;
  }
  static {
    __name(this, "BaseItemWrapper");
  }
  get productTypeId() {
    return this._baseItem.productTypeId;
  }
  get itemTypeId() {
    return this._baseItem.itemTypeId;
  }
  get petFigureString() {
    return this._baseItem.petFigureString;
  }
  get figureSetIds() {
    return this._baseItem.figureSetIds;
  }
  get baseItem() {
    return this._baseItem;
  }
  get amount() {
    return 0;
  }
  get extraData() {
    return "";
  }
  get botFigureString() {
    return "";
  }
};
