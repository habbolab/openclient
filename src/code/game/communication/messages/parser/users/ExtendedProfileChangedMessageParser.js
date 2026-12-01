var ExtendedProfileChangedMessageParser = class {
  static {
    __name(this, "ExtendedProfileChangedMessageParser");
  }
  userId = 0;
  flush() {
    return true;
  }
  parse(e) {
    this.userId = e.readInteger();
    return true;
  }
};
