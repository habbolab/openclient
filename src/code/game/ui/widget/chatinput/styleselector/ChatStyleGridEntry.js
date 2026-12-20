var ChatStyleGridEntry = class {
  constructor(e, bitmap_) {
    this._id = e;
    this._bitmap_ = bitmap_;
  }
  static {
    __name(this, "ChatStyleGridEntry");
  }
  get id() {
    return this._id;
  }
  get bitmap() {
    return this._bitmap_;
  }
};
