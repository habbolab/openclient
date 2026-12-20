var SearchResultSet = class {
  static {
    __name(this, "SearchResultSet");
  }
  _searchCodeOriginal;
  _filteringData;
  _blocks = [];
  constructor(wrapper, searchResultList = null) {
    if (searchResultList) {
      this._searchCodeOriginal = searchResultList.searchCode;
      this._filteringData = searchResultList.text;
      this._blocks.push(searchResultList);
      return;
    }
    this._searchCodeOriginal = wrapper.readString();
    this._filteringData = wrapper.readString();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._blocks.push(new SearchResultList(wrapper));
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
  findGuestRoom(flatId) {
    for (let block of this._blocks) {
      let guestRoom = block.findGuestRoom(flatId);
      if (guestRoom) return guestRoom;
    }
    return null;
  }
};
