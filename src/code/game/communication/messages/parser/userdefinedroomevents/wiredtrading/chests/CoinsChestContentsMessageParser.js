var CoinsChestContentsMessageParser = class {
  static {
    __name(this, "CoinsChestContentsMessageParser");
  }
  _chestId = 0;
  _coins = 0;
  _isUpdate = false;
  flush() {
    this._chestId = 0;
    this._coins = 0;
    this._isUpdate = false;
    return true;
  }
  parse(e) {
    this._chestId = e.readInteger();
    this._coins = e.readInteger();
    this._isUpdate = e.readBoolean();
    return true;
  }
  get chestId() {
    return this._chestId;
  }
  get coins() {
    return this._coins;
  }
  get isUpdate() {
    return this._isUpdate;
  }
};
