var FurniSpecialItem = class extends AbstractSpecialItem {
  static {
    __name(this, "FurniSpecialItem");
  }
  _typeId = -1;
  _furniName = "";
  constructor(index, setKey, itemKey, specialItemsController, furniName) {
    super(index, setKey, itemKey, specialItemsController);
    let floorItemDataByName = specialItemsController.sessionDataManager?.getFloorItemDataByName(furniName) ?? null;
    if (floorItemDataByName != null) {
      this._typeId = floorItemDataByName.id;
      this._furniName = floorItemDataByName.localizedName;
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
