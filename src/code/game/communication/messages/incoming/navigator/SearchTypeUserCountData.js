var SearchTypeUserCountData = class {
  static {
    __name(this, "SearchTypeUserCountData");
  }
  _searchType;
  _userCount;
  constructor(e) {
    this._searchType = e.readInteger();
    this._userCount = e.readInteger();
  }
  get searchType() {
    return this._searchType;
  }
  get userCount() {
    return this._userCount;
  }
  set userCount(e) {
    this._userCount = e;
  }
};
