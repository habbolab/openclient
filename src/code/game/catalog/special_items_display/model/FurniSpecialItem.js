var FurniSpecialItem = class extends AbstractSpecialItem {
  static {
    __name(this, "FurniSpecialItem");
  }
  _typeId = -1;
  _furniName = "";
  constructor(e, t, r, a, s) {
    super(e, t, r, a);
    let o = a.sessionDataManager?.getFloorItemDataByName(s) ?? null;
    if (o != null) {
      this._typeId = o.id;
      this._furniName = o.localizedName;
    }
  }
  get productTypeId() {
    return ProductCategoryEnum.FLOOR_ITEM;
  }
  get itemTypeId() {
    return String(this._typeId);
  }
  get isValid() {
    return this._typeId !== -1;
  }
  get name() {
    return this._name.length > 0 ? this._name : this._furniName;
  }
};
