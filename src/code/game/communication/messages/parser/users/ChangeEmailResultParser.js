var ChangeEmailResultParser = class {
  static {
    __name(this, "ChangeEmailResultParser");
  }
  static EMAIL_STATUS_OK = 0;
  result = 0;
  flush() {
    return true;
  }
  parse(e) {
    this.result = e.readInteger();
    return true;
  }
};
