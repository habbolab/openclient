var ChestViewItemTypeRenderableWrapper = class {
  constructor(chestItemType) {
    this._chestItemType = chestItemType;
  }
  static {
    __name(this, "ChestItemTypeRenderableWrapper");
  }
  get productTypeId() {
    return this._chestItemType.isWallItem ? ProductCategoryEnum.WALL_ITEM : ProductCategoryEnum.FLOOR_ITEM;
  }
  get itemTypeId() {
    return String(this._chestItemType.typeId);
  }
  get extraData() {
    return this._chestItemType.legacyPosterId;
  }
  get petFigureString() {
    return "";
  }
  get botFigureString() {
    return "";
  }
  get figureSetIds() {
    return [];
  }
};
