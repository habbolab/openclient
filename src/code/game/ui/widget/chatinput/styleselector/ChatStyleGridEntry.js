var ChatStyleGridEntry = class {
  constructor(id, bitmap_) {
    this._id = id;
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
