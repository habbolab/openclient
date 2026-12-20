var TagUserCountData = class {
  static {
    __name(this, "TagUserCountData");
  }
  _tag;
  _userCount;
  constructor(wrapper) {
    this._tag = wrapper.readString();
    this._userCount = wrapper.readInteger();
  }
  get tag() {
    return this._tag;
  }
  get userCount() {
    return this._userCount;
  }
};
