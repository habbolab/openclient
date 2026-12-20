var RenderableShopNftItem = class {
  static {
    __name(this, "RenderableShopNftItem");
  }
  _item;
  constructor(item) {
    this._item = item;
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
  get petFigureString() {
    return this._item.petFigureString;
  }
  get botFigureString() {
    return "";
  }
  get figureSetIds() {
    return this._item.figureSetIds;
  }
  get extraData() {
    return "";
  }
};
