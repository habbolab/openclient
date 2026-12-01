var GroupDetailsChangedMessageParser = class {
  static {
    __name(this, "GroupDetailsChangedMessageParser");
  }
  groupId = 0;
  flush() {
    return true;
  }
  parse(e) {
    this.groupId = e.readInteger();
    return true;
  }
};
