var SharedVariable = class {
  static {
    __name(this, "SharedVariable");
  }
  _roomId;
  _roomName;
  _wiredVariable;
  constructor(wrapper) {
    this._roomId = wrapper.readInteger();
    this._roomName = wrapper.readString();
    this._wiredVariable = new WiredVariable(wrapper);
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
