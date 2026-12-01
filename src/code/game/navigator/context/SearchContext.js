var SearchContext = class {
  static {
    __name(this, "SearchContext");
  }
  _searchCode;
  _filtering;
  constructor(e, t) {
    this._searchCode = e;
    this._filtering = t;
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
