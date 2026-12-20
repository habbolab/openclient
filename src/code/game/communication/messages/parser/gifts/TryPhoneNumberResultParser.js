var TryPhoneNumberResultParser = class {
  static {
    __name(this, "TryPhoneNumberResultParser");
  }
  _resultCode = -1;
  _millisToAllowProcessReset = 0;
  get resultCode() {
    return this._resultCode;
  }
  get millisToAllowProcessReset() {
    return this._millisToAllowProcessReset;
  }
  flush() {
    this._resultCode = -1;
    return true;
  }
  parse(wrapper) {
    this._resultCode = wrapper.readInteger();
    this._millisToAllowProcessReset = wrapper.readInteger();
    return true;
  }
};
