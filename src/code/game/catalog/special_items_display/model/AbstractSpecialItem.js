var AbstractSpecialItem = class {
  static {
    __name(this, "AbstractSpecialItem");
  }
  _index;
  _setKey;
  _itemKey;
  _name;
  _description;
  constructor(e, t, r, a) {
    this._index = e;
    this._setKey = t;
    this._itemKey = r;
    this._name = a.localizationManager?.getLocalization(`special_items.${t}.body.${r}.title`, "") ?? "";
    this._description = a.localizationManager?.getLocalization(`special_items.${t}.body.${r}.desc`, "") ?? "";
  }
  get index() {
    return this._index;
  }
  get name() {
    return this._name;
  }
  get description() {
    return this._description;
  }
  get itemKey() {
    return this._itemKey;
  }
  get productTypeId() {
    return ProductCategoryEnum.UNKNOWN;
  }
  get itemTypeId() {
    return "";
  }
  get petFigureString() {
    return "";
  }
  get figureSetIds() {
    return [];
  }
  get isValid() {
    return false;
  }
  get extraData() {
    return "";
  }
  get botFigureString() {
    return "";
  }
};
