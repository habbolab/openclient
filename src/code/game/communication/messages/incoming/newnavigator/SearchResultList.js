var SearchResultList = class {
  static {
    __name(this, "SearchResultList");
  }
  static ACTION_BACK = 2;
  static ACTION_SHOW_MORE = 1;
  static ACTION_NONE = 0;
  _searchCode;
  _text;
  _actionAllowed;
  _forceClosed;
  _viewMode;
  _guestRooms = [];
  constructor(e) {
    this._searchCode = e.readString();
    this._text = e.readString();
    this._actionAllowed = e.readInteger();
    this._forceClosed = e.readBoolean();
    this._viewMode = e.readInteger();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._guestRooms.push(new GuestRoomData(e));
  }
  get guestRooms() {
    return this._guestRooms;
  }
  get searchCode() {
    return this._searchCode;
  }
  get text() {
    return this._text;
  }
  get actionAllowed() {
    return this._actionAllowed;
  }
  get forceClosed() {
    return this._forceClosed;
  }
  get viewMode() {
    return this._viewMode;
  }
  set viewMode(e) {
    this._viewMode = e;
  }
  findGuestRoom(e) {
    for (let t of this._guestRooms) if (t.flatId === e) return t;
    return null;
  }
};
