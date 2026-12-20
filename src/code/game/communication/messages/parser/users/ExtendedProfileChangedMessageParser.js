var ExtendedProfileChangedMessageParser = class {
  static {
    __name(this, "ExtendedProfileChangedMessageParser");
  }
  userId = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this.userId = wrapper.readInteger();
    return true;
  }
};
