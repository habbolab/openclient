var GroupDetailsChangedMessageParser = class {
  static {
    __name(this, "GroupDetailsChangedMessageParser");
  }
  groupId = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this.groupId = wrapper.readInteger();
    return true;
  }
};
