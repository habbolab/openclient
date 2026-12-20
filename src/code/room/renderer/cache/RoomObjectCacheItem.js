var RoomObjectCacheItem = class {
  static {
    __name(this, "RoomObjectCacheItem");
  }
  _objectId = 0;
  _location;
  _sprites;
  constructor(roomObjectVariableAccurateZ) {
    this._location = new RoomObjectLocationCacheItem(roomObjectVariableAccurateZ);
    this._sprites = new RoomObjectSortableSpriteCacheItem();
  }
  get location() {
    return this._location;
  }
  get sprites() {
    return this._sprites;
  }
  get objectId() {
    return this._objectId;
  }
  set objectId(objectId) {
    this._objectId = objectId;
  }
  dispose() {
    this._location?.dispose();
    this._location = null;
    this._sprites?.dispose();
    this._sprites = null;
  }
};
