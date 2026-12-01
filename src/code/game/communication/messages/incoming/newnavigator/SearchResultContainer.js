var SearchResultContainer = class {
  static {
    __name(this, "SearchResultContainer");
  }
  _searchCodeOriginal;
  _filteringData;
  _resultSet;
  constructor(e) {
    this._searchCodeOriginal = e.searchCodeOriginal;
    this._filteringData = e.filteringData;
    this._resultSet = e;
  }
  get searchCodeOriginal() {
    return this._searchCodeOriginal;
  }
  get filteringData() {
    return this._filteringData;
  }
  get resultSet() {
    return this._resultSet;
  }
  findGuestRoom(e) {
    return this._resultSet ? this._resultSet.findGuestRoom(e) : null;
  }
};
