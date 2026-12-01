var SleepMessageParser = class {
  static {
    __name(this, "SleepMessageParser");
  }
  _userId = 0;
  _sleeping = false;
  get userId() {
    return this._userId;
  }
  get sleeping() {
    return this._sleeping;
  }
  flush() {
    this._userId = 0;
    return true;
  }
  parse(e) {
    return e ? ((this._userId = e.readInteger()), (this._sleeping = e.readBoolean()), true) : false;
  }
};
