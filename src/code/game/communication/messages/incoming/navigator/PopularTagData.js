var PopularTagData = class {
  static {
    __name(this, "PopularTagData");
  }
  _tagName;
  _userCount;
  constructor(wrapper) {
    this._tagName = wrapper.readString();
    this._userCount = wrapper.readInteger();
  }
  get tagName() {
    return this._tagName;
  }
  get userCount() {
    return this._userCount;
  }
};
