var RespectNotificationMessageParser = class {
  static {
    __name(this, "RespectNotificationMessageParser");
  }
  userId = 0;
  respectTotal = 0;
  flush() {
    return true;
  }
  parse(e) {
    this.userId = e.readInteger();
    this.respectTotal = e.readInteger();
    return true;
  }
};
