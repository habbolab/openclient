var HabboGroupJoinFailedMessageParser = class {
  static {
    __name(this, "HabboGroupJoinFailedMessageParser");
  }
  static INSUFFICIENT_SUBSCRIPTION_LEVEL = 4;
  reason = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this.reason = wrapper.readInteger();
    return true;
  }
};
