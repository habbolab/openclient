var RoomObjectBadgeImageAssetListener = class {
  static {
    __name(this, "RoomObjectBadgeImageAssetListener");
  }
  _object;
  _groupBadge;
  constructor(object, groupBadge) {
    this._object = object;
    this._groupBadge = groupBadge;
  }
  get object() {
    return this._object;
  }
  get groupBadge() {
    return this._groupBadge;
  }
};
