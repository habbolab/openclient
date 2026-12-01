var HabboGroupDeactivatedMessageParser = class {
  static {
    __name(this, "HabboGroupDeactivatedMessageParser");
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
