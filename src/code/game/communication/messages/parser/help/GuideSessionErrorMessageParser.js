var GuideSessionErrorMessageParser = class {
  static {
    __name(this, "GuideSessionErrorMessageParser");
  }
  static ERROR_GENERIC = 0;
  static ERROR_GUIDES_REJECT = 1;
  static ERROR_NOT_ENOUGH_GUIDES = 2;
  static ERROR_NOT_ENOUGH_VOTES = 3;
  static ERROR_NO_CHATLOG_FOUND = 4;
  _errorCode = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._errorCode = wrapper.readInteger();
    return true;
  }
  get errorCode() {
    return this._errorCode;
  }
};
