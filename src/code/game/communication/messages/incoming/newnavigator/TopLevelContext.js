var TopLevelContext = class {
  static {
    __name(this, "TopLevelContext");
  }
  _searchCode;
  _quickLinks = [];
  constructor(e) {
    this._searchCode = e.readString();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._quickLinks.push(new SavedSearch(e));
  }
  get searchCode() {
    return this._searchCode;
  }
  get quickLinks() {
    return this._quickLinks;
  }
};
