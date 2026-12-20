var IgnoreResultMessageParser = class {
  static {
    __name(this, "IgnoreResultMessageParser");
  }
  result = -1;
  ignoredUserId = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this.result = wrapper.readInteger();
    this.ignoredUserId = wrapper.readInteger();
    return true;
  }
};
