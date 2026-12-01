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
  parse(e) {
    this._chestId = e.readInteger();
    this._totalFragments = e.readInteger();
    this._fragmentNo = e.readInteger();
    this._storageChunk = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._storageChunk.push(new ChestStorage(e));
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
