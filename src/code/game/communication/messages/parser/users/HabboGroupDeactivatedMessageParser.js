var HabboGroupDeactivatedMessageParser = class {
  static {
    __name(this, "HabboGroupDeactivatedMessageParser");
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
