var SearchTypeUserCountData = class {
  static {
    __name(this, "SearchTypeUserCountData");
  }
  _searchType;
  _userCount;
  constructor(wrapper) {
    this._searchType = wrapper.readInteger();
    this._userCount = wrapper.readInteger();
  }
  get searchType() {
    return this._searchType;
  }
  get userCount() {
    return this._userCount;
  }
  set userCount(userCount) {
    this._userCount = userCount;
  }
};
