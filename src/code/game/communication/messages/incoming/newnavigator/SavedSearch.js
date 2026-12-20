var SavedSearch = class {
  static {
    __name(this, "SavedSearch");
  }
  _id;
  _searchCode;
  _filter;
  _localization;
  constructor(wrapper) {
    this._id = wrapper.readInteger();
    this._searchCode = wrapper.readString();
    this._filter = wrapper.readString();
    this._localization = wrapper.readString();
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
