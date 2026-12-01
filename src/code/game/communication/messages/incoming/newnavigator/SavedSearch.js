var SavedSearch = class {
  static {
    __name(this, "SavedSearch");
  }
  _id;
  _searchCode;
  _filter;
  _localization;
  constructor(e) {
    this._id = e.readInteger();
    this._searchCode = e.readString();
    this._filter = e.readString();
    this._localization = e.readString();
  }
  get id() {
    return this._id;
  }
  get searchCode() {
    return this._searchCode;
  }
  get filter() {
    return this._filter;
  }
  get localization() {
    return this._localization;
  }
};
