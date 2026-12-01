var ItemsChestContentsUpdatedMessageParser = class {
  static {
    __name(this, "ItemsChestContentsUpdatedMessageParser");
  }
  _addedStorage = null;
  _chestId = 0;
  _removedIds = null;
  flush() {
    this._chestId = 0;
    this._removedIds = null;
    this._addedStorage = null;
    return true;
  }
  parse(e) {
    this._chestId = e.readInteger();
    this._removedIds = [];
    this._addedStorage = [];
    let t = e.readInteger();
    for (let a = 0; a < t; a++) this._removedIds.push(e.readInteger());
    let r = e.readInteger();
    for (let a = 0; a < r; a++) this._addedStorage.push(new ChestStorage(e));
    return true;
  }
  get removedIds() {
    return this._removedIds;
  }
  get addedStorage() {
    return this._addedStorage;
  }
  get chestId() {
    return this._chestId;
  }
};
