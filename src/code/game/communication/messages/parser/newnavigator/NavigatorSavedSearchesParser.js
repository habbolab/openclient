var NavigatorSavedSearchesParser = class {
  static {
    __name(this, "NavigatorSavedSearchesParser");
  }
  _savedSearches = [];
  flush() {
    this._savedSearches = [];
    return true;
  }
  parse(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._savedSearches.push(new SavedSearch(wrapper));
    return true;
  }
  get savedSearches() {
    return this._savedSearches;
  }
};
