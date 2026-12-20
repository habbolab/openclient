var SearchContext = class {
  static {
    __name(this, "SearchContext");
  }
  _searchCode;
  _filtering;
  constructor(searchCode, filtering) {
    this._searchCode = searchCode;
    this._filtering = filtering;
  }
  get searchCode() {
    return this._searchCode;
  }
  get filtering() {
    return this._filtering;
  }
  toString() {
    return `${this._searchCode} : ${this._filtering}`;
  }
};
