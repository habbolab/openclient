var HabboGroupJoinFailedMessageParser = class {
  static {
    __name(this, "HabboGroupJoinFailedMessageParser");
  }
  static INSUFFICIENT_SUBSCRIPTION_LEVEL = 4;
  reason = 0;
  flush() {
    return true;
  }
  parse(e) {
    this.reason = e.readInteger();
    return true;
  }
};
