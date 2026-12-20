var DanceMessageParser = class {
  static {
    __name(this, "DanceMessageParser");
  }
  _userId = 0;
  _danceStyle = 0;
  get userId() {
    return this._userId;
  }
  get danceStyle() {
    return this._danceStyle;
  }
  flush() {
    this._userId = 0;
    return true;
  }
  parse(wrapper) {
    return wrapper ? ((this._userId = wrapper.readInteger()), (this._danceStyle = wrapper.readInteger()), true) : false;
  }
};
