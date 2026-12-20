var CurrentTimingCodeMessageParser = class {
  static {
    __name(this, "CurrentTimingCodeMessageParser");
  }
  _schedulingStr = "";
  _code = "";
  flush() {
    return true;
  }
  parse(wrapper) {
    this._schedulingStr = wrapper.readString();
    this._code = wrapper.readString();
    return true;
  }
  get schedulingStr() {
    return this._schedulingStr;
  }
  get code() {
    return this._code;
  }
};
