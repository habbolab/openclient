var PlaceObjectMessageComposer = class {
  static {
    __name(this, "PlaceObjectMessageComposer");
  }
  constructor(objectId, objectCategory, wallLocation, a, s, dir) {
    this._objectId = objectId;
    this._objectCategory = objectCategory;
    this._wallLocation = wallLocation;
    this._x = a;
    this._y = s;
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
