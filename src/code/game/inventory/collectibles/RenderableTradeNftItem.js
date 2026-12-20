var RenderableTradeNftItem = class {
  constructor(item) {
    this._item = item;
  }
  static {
    __name(this, "RenderableTradeNftItem");
  }
  get item() {
    return this._item;
  }
  get productTypeId() {
    return this._item.productTypeId;
  }
  get itemTypeId() {
    return this._item.itemTypeId;
  }
  get extraData() {
    return "";
  }
  get petFigureString() {
    return this._item.petFigureString;
  }
  get botFigureString() {
    return "";
  }
  get figureSetIds() {
    return this._item.figureSetIds;
  }
};
