var GuildEditFailedMessageParser = class {
  static {
    __name(this, "GuildEditFailedMessageParser");
  }
  static INSUFFICIENT_SUBSCRIPTION_LEVEL = 2;
  reason = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this.reason = wrapper.readInteger();
    return true;
  }
};
