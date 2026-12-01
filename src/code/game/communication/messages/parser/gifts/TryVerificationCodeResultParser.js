var TryVerificationCodeResultParser = class {
  static {
    __name(this, "TryVerificationCodeResultParser");
  }
  _resultCode = -1;
  _millisecondsToAllowProcessReset = -1;
  get resultCode() {
    return this._resultCode;
  }
  get millisecondsToAllowProcessReset() {
    return this._millisecondsToAllowProcessReset;
  }
  flush() {
    this._resultCode = -1;
    this._millisecondsToAllowProcessReset = -1;
    return true;
  }
  parse(e) {
    this._resultCode = e.readInteger();
    this._millisecondsToAllowProcessReset = e.readInteger();
    return true;
  }
};
