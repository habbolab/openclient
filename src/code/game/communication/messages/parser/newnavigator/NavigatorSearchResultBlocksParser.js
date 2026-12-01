var NavigatorSearchResultBlocksParser = class {
  static {
    __name(this, "NavigatorSearchResultBlocksParser");
  }
  _searchResult = null;
  flush() {
    this._searchResult = null;
    return true;
  }
  parse(e) {
    this._searchResult = new SearchResultSet(e);
    return true;
  }
  get searchResult() {
    return this._searchResult;
  }
};
