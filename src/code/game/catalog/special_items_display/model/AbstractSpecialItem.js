var AbstractSpecialItem = class {
  static {
    __name(this, "AbstractSpecialItem");
  }
  _index;
  _setKey;
  _itemKey;
  _name;
  _description;
  constructor(index, setKey, itemKey, specialItemsController) {
    this._index = index;
    this._setKey = setKey;
    this._itemKey = itemKey;
    this._name =
      specialItemsController.localizationManager?.getLocalization(
        `special_items.${setKey}.body.${itemKey}.title`,
        "",
      ) ?? "";
    this._description =
      specialItemsController.localizationManager?.getLocalization(`special_items.${setKey}.body.${itemKey}.desc`, "") ??
      "";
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
