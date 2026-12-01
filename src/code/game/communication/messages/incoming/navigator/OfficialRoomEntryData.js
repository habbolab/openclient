var OfficialRoomEntryData = class OfficialRoomEntryData {
  static {
    __name(this, "OfficialRoomEntryData");
  }
  static TYPE_FOLDER = 4;
  static TYPE_GUEST_ROOM = 2;
  static TYPE_TAG = 1;
  _index;
  _popupCaption;
  _popupDesc;
  _showDetails;
  _picText;
  _picRef;
  _folderId;
  _userCount;
  _type;
  _tag = "";
  _guestRoomData = null;
  _open = false;
  _disposed = false;
  constructor(e) {
    this._index = e.readInteger();
    this._popupCaption = e.readString();
    this._popupDesc = e.readString();
    this._showDetails = e.readInteger() === 1;
    this._picText = e.readString();
    this._picRef = e.readString();
    this._folderId = e.readInteger();
    this._userCount = e.readInteger();
    this._type = e.readInteger();
    if (this._type === OfficialRoomEntryData.TYPE_TAG) {
      this._tag = e.readString();
    } else {
      if (this._type === OfficialRoomEntryData.TYPE_GUEST_ROOM) {
        this._guestRoomData = new GuestRoomData(e);
      } else {
        this._open = e.readBoolean();
      }
    }
  }
  get disposed() {
    return this._disposed;
  }
  get type() {
    return this._type;
  }
  get index() {
    return this._index;
  }
  get popupCaption() {
    return this._popupCaption;
  }
  get popupDesc() {
    return this._popupDesc;
  }
  get showDetails() {
    return this._showDetails;
  }
  get picText() {
    return this._picText;
  }
  get picRef() {
    return this._picRef;
  }
  get folderId() {
    return this._folderId;
  }
  get tag() {
    return this._tag;
  }
  get userCount() {
    return this._userCount;
  }
  get guestRoomData() {
    return this._guestRoomData;
  }
  get open() {
    return this._open;
  }
  get maxUsers() {
    return this.type === OfficialRoomEntryData.TYPE_GUEST_ROOM ? (this._guestRoomData?.maxUserCount ?? 0) : 0;
  }
  toggleOpen() {
    this._open = !this._open;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._guestRoomData?.dispose();
      this._guestRoomData = null;
    }
  }
};
