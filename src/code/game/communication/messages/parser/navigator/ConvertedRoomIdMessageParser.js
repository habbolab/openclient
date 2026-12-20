var ConvertedRoomIdMessageParser = class {
  static {
    __name(this, "ConvertedRoomIdMessageParser");
  }
  _globalId = null;
  _convertedId = 0;
  parse(wrapper) {
    this._globalId = wrapper.readString();
    this._convertedId = wrapper.readInteger();
    return true;
  }
  flush() {
    this._globalId = null;
    return true;
  }
  get globalId() {
    return this._globalId;
  }
  get convertedId() {
    return this._convertedId;
  }
};
