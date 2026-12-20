var PickupObjectMessageComposer = class {
  static {
    __name(this, "PickupObjectMessageComposer");
  }
  constructor(objectId, objectCategory, confirmed = false) {
    this._objectId = objectId;
    this._objectCategory = objectCategory;
    this._confirmed = confirmed;
  }
  getMessageArray() {
    let categoryCode = 0;
    switch (this._objectCategory) {
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
        categoryCode = 2;
        break;
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM:
        categoryCode = 1;
        break;
      default:
        return [];
    }
    return [categoryCode, this._objectId, this._confirmed];
  }
  dispose() {}
};
