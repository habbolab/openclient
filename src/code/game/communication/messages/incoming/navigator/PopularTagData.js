var PopularTagData = class {
  static {
    __name(this, "PopularTagData");
  }
  _tagName;
  _userCount;
  constructor(e) {
    this._tagName = e.readString();
    this._userCount = e.readInteger();
  }
  get tagName() {
    return this._tagName;
  }
  get userCount() {
    return this._userCount;
  }
};
