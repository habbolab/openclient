var SearchFaqsMessageComposer = class {
  static {
    __name(this, "SearchFaqsMessageComposer");
  }
  _searchString;
  constructor(searchString) {
    this._searchString = searchString;
  }
  getMessageArray() {
    return [this._searchString];
  }
  dispose() {}
};
