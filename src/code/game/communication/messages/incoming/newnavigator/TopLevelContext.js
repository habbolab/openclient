var TopLevelContext = class {
  static {
    __name(this, "TopLevelContext");
  }
  _searchCode;
  _quickLinks = [];
  constructor(wrapper) {
    this._searchCode = wrapper.readString();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._quickLinks.push(new SavedSearch(wrapper));
  }
  get searchCode() {
    return this._searchCode;
  }
  get quickLinks() {
    return this._quickLinks;
  }
};
