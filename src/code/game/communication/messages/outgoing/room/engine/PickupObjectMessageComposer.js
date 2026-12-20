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
    let e = 0;
    switch (this._objectCategory) {
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
        e = 2;
        break;
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM:
        e = 1;
        break;
      default:
        return [];
    }
    return [e, this._objectId, this._confirmed];
  }
  dispose() {}
};
