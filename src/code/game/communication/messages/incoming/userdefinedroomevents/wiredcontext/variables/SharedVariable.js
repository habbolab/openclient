var SharedVariable = class {
  static {
    __name(this, "SharedVariable");
  }
  _roomId;
  _roomName;
  _wiredVariable;
  constructor(e) {
    this._roomId = e.readInteger();
    this._roomName = e.readString();
    this._wiredVariable = new WiredVariable(e);
  }
  get wiredVariable() {
    return this._wiredVariable;
  }
  get roomId() {
    return this._roomId;
  }
  get roomName() {
    return this._roomName;
  }
};
