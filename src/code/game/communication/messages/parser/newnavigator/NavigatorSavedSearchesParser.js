var NavigatorSavedSearchesParser = class {
  static {
    __name(this, "NavigatorSavedSearchesParser");
  }
  _savedSearches = [];
  flush() {
    this._savedSearches = [];
    return true;
  }
  parse(e) {
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._savedSearches.push(new SavedSearch(e));
    return true;
  }
  get savedSearches() {
    return this._savedSearches;
  }
};
