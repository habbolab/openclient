var SearchResultContainer = class {
  static {
    __name(this, "SearchResultContainer");
  }
  _searchCodeOriginal;
  _filteringData;
  _resultSet;
  constructor(resultSet) {
    this._searchCodeOriginal = resultSet.searchCodeOriginal;
    this._filteringData = resultSet.filteringData;
    this._resultSet = resultSet;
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
  findGuestRoom(flatId) {
    return this._resultSet ? this._resultSet.findGuestRoom(flatId) : null;
  }
};
