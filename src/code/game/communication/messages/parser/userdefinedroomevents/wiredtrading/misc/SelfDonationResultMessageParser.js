var SelfDonationResultMessageParser = class {
  static {
    __name(this, "SelfDonationResultMessageParser");
  }
  static DONATION_RESULT_FAILED = 2;
  static RESULT_NOT_ALLOWED = 1;
  static RESULT_SUCCESS = 0;
  _resultCode = -1;
  get resultCode() {
    return this._resultCode;
  }
  flush() {
    this._resultCode = -1;
    return true;
  }
  parse(wrapper) {
    this._resultCode = wrapper.readInteger();
    return true;
  }
};
