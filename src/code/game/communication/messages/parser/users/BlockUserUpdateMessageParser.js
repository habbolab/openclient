var BlockUserUpdateMessageParser = class {
  static {
    __name(this, "BlockUserUpdateMessageParser");
  }
  result = -1;
  userId = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this.result = wrapper.readInteger();
    this.userId = wrapper.readInteger();
    return true;
  }
};
