var ItemsChestContentsChunkMessageParser = class {
  static {
    __name(this, "ItemsChestContentsChunkMessageParser");
  }
  _chestId = 0;
  _fragmentNo = 0;
  _storageChunk = null;
  _totalFragments = 0;
  flush() {
    this._chestId = 0;
    this._totalFragments = 0;
    this._fragmentNo = 0;
    this._storageChunk = null;
    return true;
  }
  parse(wrapper) {
    this._chestId = wrapper.readInteger();
    this._totalFragments = wrapper.readInteger();
    this._fragmentNo = wrapper.readInteger();
    this._storageChunk = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._storageChunk.push(new ChestStorage(wrapper));
    return true;
  }
  get chestId() {
    return this._chestId;
  }
  get totalFragments() {
    return this._totalFragments;
  }
  get fragmentNo() {
    return this._fragmentNo;
  }
  get storageChunk() {
    return this._storageChunk;
  }
};
