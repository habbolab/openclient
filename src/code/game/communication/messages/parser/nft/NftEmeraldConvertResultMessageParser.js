var NftEmeraldConvertResultMessageParser = class {
  static {
    __name(this, "NftEmeraldConvertResultMessageParser");
  }
  static RESULT_SUCCESS = 0;
  static RESULT_NOT_FOUND = 1;
  static RESULT_NOT_OWNER = 2;
  static RESULT_NOT_CONVERTIBLE = 3;
  static RESULT_DISABLED = 4;
  static RESULT_NOT_IN_COLLECTOR_WALLET = 5;
  _stuffId = 0;
  _result = 0;
  flush() {
    this._stuffId = 0;
    this._result = 0;
    return true;
  }
  parse(wrapper) {
    this._stuffId = wrapper.readInteger();
    this._result = wrapper.readShort();
    return true;
  }
  get stuffId() {
    return this._stuffId;
  }
  get result() {
    return this._result;
  }
};
