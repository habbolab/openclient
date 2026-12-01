var WiredLinkConnection = class {
  static {
    __name(this, "WiredLinkConnection");
  }
  _roomId;
  _roomName;
  _furniId;
  _isBuildersClub;
  _receiveLocal;
  constructor(e) {
    this._roomId = e.readInteger();
    this._roomName = e.readString();
    this._furniId = e.readInteger();
    this._isBuildersClub = e.readBoolean();
    this._receiveLocal = e.readBoolean();
  }
  get roomId() {
    return this._roomId;
  }
  get roomName() {
    return this._roomName;
  }
  get furniId() {
    return this._furniId;
  }
  get isBuildersClub() {
    return this._isBuildersClub;
  }
  get receiveLocal() {
    return this._receiveLocal;
  }
};
