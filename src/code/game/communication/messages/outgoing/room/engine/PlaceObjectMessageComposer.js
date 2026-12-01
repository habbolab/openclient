var PlaceObjectMessageComposer = class {
  static {
    __name(this, "PlaceObjectMessageComposer");
  }
  constructor(e, t, r, a, s, o) {
    this._objectId = e;
    this._objectCategory = t;
    this._wallLocation = r;
    this._x = a;
    this._y = s;
    this._dir = o;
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
