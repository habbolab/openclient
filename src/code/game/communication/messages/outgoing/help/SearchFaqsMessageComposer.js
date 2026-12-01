var SearchFaqsMessageComposer = class {
  static {
    __name(this, "SearchFaqsMessageComposer");
  }
  _searchString;
  constructor(e) {
    this._searchString = e;
  }
  getMessageArray() {
    return [this._searchString];
  }
  dispose() {}
};
