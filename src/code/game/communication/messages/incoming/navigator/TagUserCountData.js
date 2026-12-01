var TagUserCountData = class {
  static {
    __name(this, "TagUserCountData");
  }
  _tag;
  _userCount;
  constructor(e) {
    this._tag = e.readString();
    this._userCount = e.readInteger();
  }
  get tag() {
    return this._tag;
  }
  get userCount() {
    return this._userCount;
  }
};
