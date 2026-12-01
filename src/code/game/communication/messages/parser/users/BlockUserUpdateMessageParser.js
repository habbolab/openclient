var BlockUserUpdateMessageParser = class {
  static {
    __name(this, "BlockUserUpdateMessageParser");
  }
  result = -1;
  userId = 0;
  flush() {
    return true;
  }
  parse(e) {
    this.result = e.readInteger();
    this.userId = e.readInteger();
    return true;
  }
};
