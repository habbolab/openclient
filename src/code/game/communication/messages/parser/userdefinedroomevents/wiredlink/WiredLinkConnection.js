var WiredLinkConnection = class {
  static {
    __name(this, "WiredLinkConnection");
  }
  _roomId;
  _roomName;
  _furniId;
  _isBuildersClub;
  _receiveLocal;
  constructor(wrapper) {
    this._roomId = wrapper.readInteger();
    this._roomName = wrapper.readString();
    this._furniId = wrapper.readInteger();
    this._isBuildersClub = wrapper.readBoolean();
    this._receiveLocal = wrapper.readBoolean();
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
