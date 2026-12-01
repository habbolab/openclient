var GuildEditFailedMessageParser = class {
  static {
    __name(this, "GuildEditFailedMessageParser");
  }
  static INSUFFICIENT_SUBSCRIPTION_LEVEL = 2;
  reason = 0;
  flush() {
    return true;
  }
  parse(e) {
    this.reason = e.readInteger();
    return true;
  }
};
