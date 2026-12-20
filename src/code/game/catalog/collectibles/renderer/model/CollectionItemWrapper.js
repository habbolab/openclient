var CollectionItemWrapper = class {
  constructor(collectionItem) {
    this._collectionItem = collectionItem;
  }
  static {
    __name(this, "CollectionItemWrapper");
  }
  get productTypeId() {
    return this._collectionItem.productTypeId;
  }
  get itemTypeId() {
    return this._collectionItem.itemTypeId;
  }
  get extraData() {
    return "";
  }
  get amount() {
    return this._collectionItem.amount;
  }
  get petFigureString() {
    return this._collectionItem.petFigureString;
  }
  get figureSetIds() {
    return this._collectionItem.figureSetIds;
  }
  get collectionItem() {
    return this._collectionItem;
  }
  get botFigureString() {
    return "";
  }
};
