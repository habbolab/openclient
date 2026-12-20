var TraxChannelItem = class {
  constructor(id, length) {
    this._id = id;
    this._length = length;
  }
  static {
    __name(this, "TraxChannelItem");
  }
  get id() {
    return this._id;
  }
  get length() {
    return this._length;
  }
};
