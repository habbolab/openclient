var PlaceObjectMessageComposer = class {
  static {
    __name(this, "PlaceObjectMessageComposer");
  }
  constructor(objectId, objectCategory, wallLocation, x, y, dir) {
    this._objectId = objectId;
    this._objectCategory = objectCategory;
    this._wallLocation = wallLocation;
    this._x = x;
    this._y = y;
    this._dir = dir;
  }
  getMessageArray() {
    switch (this._objectCategory) {
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
        return [`${this._objectId} ${this._x} ${this._y} ${this._dir}`];
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM:
        return [`${this._objectId} ${this._wallLocation}`];
      default:
        return [];
    }
  }
  dispose() {}
};
