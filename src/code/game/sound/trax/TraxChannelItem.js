var TraxChannelItem = class {
  constructor(e, length) {
    this._id = e;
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
