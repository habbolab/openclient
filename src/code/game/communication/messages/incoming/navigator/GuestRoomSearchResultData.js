var GuestRoomSearchResultData = class {
  static {
    __name(this, "GuestRoomSearchResultData");
  }
  _searchType;
  _searchParam;
  _rooms = [];
  _ad = null;
  _disposed = false;
  constructor(wrapper) {
    this._searchType = wrapper.readInteger();
    this._searchParam = wrapper.readString();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._rooms.push(new GuestRoomData(wrapper));
    if (wrapper.readBoolean()) {
      this._ad = new OfficialRoomEntryData(wrapper);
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
      if (this._rooms) for (let room of this._rooms) room.dispose();
      this._ad?.dispose();
      this._ad = null;
      this._rooms = null;
    }
  }
};
