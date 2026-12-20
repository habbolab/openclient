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
  parse(wrapper) {
    this._resultCode = wrapper.readInteger();
    this._millisecondsToAllowProcessReset = wrapper.readInteger();
    return true;
  }
};
