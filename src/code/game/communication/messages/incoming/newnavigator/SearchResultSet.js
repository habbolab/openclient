var SearchResultSet = class {
  static {
    __name(this, "SearchResultSet");
  }
  _searchCodeOriginal;
  _filteringData;
  _blocks = [];
  constructor(e, t = null) {
    if (t) {
      this._searchCodeOriginal = t.searchCode;
      this._filteringData = t.text;
      this._blocks.push(t);
      return;
    }
    this._searchCodeOriginal = e.readString();
    this._filteringData = e.readString();
    let r = e.readInteger();
    for (let a = 0; a < r; a++) this._blocks.push(new SearchResultList(e));
  }
  get searchCodeOriginal() {
    return this._searchCodeOriginal;
  }
  get filteringData() {
    return this._filteringData;
  }
  get blocks() {
    return this._blocks;
  }
  findGuestRoom(e) {
    for (let t of this._blocks) {
      let r = t.findGuestRoom(e);
      if (r) return r;
    }
    return null;
  }
};
