var IgnoreResultMessageParser = class {
  static {
    __name(this, "IgnoreResultMessageParser");
  }
  result = -1;
  ignoredUserId = 0;
  flush() {
    return true;
  }
  parse(e) {
    this.result = e.readInteger();
    this.ignoredUserId = e.readInteger();
    return true;
  }
};
