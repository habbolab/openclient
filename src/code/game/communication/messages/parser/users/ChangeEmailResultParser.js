var ChangeEmailResultParser = class {
  static {
    __name(this, "ChangeEmailResultParser");
  }
  static EMAIL_STATUS_OK = 0;
  result = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this.result = wrapper.readInteger();
    return true;
  }
};
