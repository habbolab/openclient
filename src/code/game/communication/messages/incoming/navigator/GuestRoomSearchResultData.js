var GuestRoomSearchResultData = class {
  static {
    __name(this, "GuestRoomSearchResultData");
  }
  _searchType;
  _searchParam;
  _rooms = [];
  _ad = null;
  _disposed = false;
  constructor(e) {
    this._searchType = e.readInteger();
    this._searchParam = e.readString();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._rooms.push(new GuestRoomData(e));
    if (e.readBoolean()) {
      this._ad = new OfficialRoomEntryData(e);
    }
  }
  get disposed() {
    return this._disposed;
  }
  get searchType() {
    return this._searchType;
  }
  get searchParam() {
    return this._searchParam;
  }
  get rooms() {
    return this._rooms;
  }
  get ad() {
    return this._ad;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      if (this._rooms) for (let e of this._rooms) e.dispose();
      this._ad?.dispose();
      this._ad = null;
      this._rooms = null;
    }
  }
};
