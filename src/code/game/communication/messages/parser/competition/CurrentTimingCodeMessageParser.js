var CurrentTimingCodeMessageParser = class {
  static {
    __name(this, "CurrentTimingCodeMessageParser");
  }
  _schedulingStr = "";
  _code = "";
  flush() {
    return true;
  }
  parse(e) {
    this._schedulingStr = e.readString();
    this._code = e.readString();
    return true;
  }
  get schedulingStr() {
    return this._schedulingStr;
  }
  get code() {
    return this._code;
  }
};
