var NavigatorSearchResultBlocksParser = class {
  static {
    __name(this, "NavigatorSearchResultBlocksParser");
  }
  _searchResult = null;
  flush() {
    this._searchResult = null;
    return true;
  }
  parse(wrapper) {
    this._searchResult = new SearchResultSet(wrapper);
    return true;
  }
  get searchResult() {
    return this._searchResult;
  }
};
