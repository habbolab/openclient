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
  constructor(wrapper) {
    this._searchCode = wrapper.readString();
    this._text = wrapper.readString();
    this._actionAllowed = wrapper.readInteger();
    this._forceClosed = wrapper.readBoolean();
    this._viewMode = wrapper.readInteger();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._guestRooms.push(new GuestRoomData(wrapper));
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
  set viewMode(viewMode) {
    this._viewMode = viewMode;
  }
  findGuestRoom(flatId) {
    for (let guestRoom of this._guestRooms) if (guestRoom.flatId === flatId) return guestRoom;
    return null;
  }
};
