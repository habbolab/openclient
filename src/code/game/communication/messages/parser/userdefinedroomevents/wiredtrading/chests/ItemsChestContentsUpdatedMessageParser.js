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
  parse(wrapper) {
    this._chestId = wrapper.readInteger();
    this._removedIds = [];
    this._addedStorage = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._removedIds.push(wrapper.readInteger());
    let addedCount = wrapper.readInteger();
    for (let i = 0; i < addedCount; i++) this._addedStorage.push(new ChestStorage(wrapper));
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
