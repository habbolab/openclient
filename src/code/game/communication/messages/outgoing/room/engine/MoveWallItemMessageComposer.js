var MoveWallItemMessageComposer = class {
  static {
    __name(this, "MoveWallItemMessageComposer");
  }
  _data = [];
  constructor(objectId, objectCategory, wallLocation) {
    this._data.push(objectId);
    this._data.push(wallLocation);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
