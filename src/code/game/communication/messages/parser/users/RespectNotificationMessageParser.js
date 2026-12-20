var RespectNotificationMessageParser = class {
  static {
    __name(this, "RespectNotificationMessageParser");
  }
  userId = 0;
  respectTotal = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this.userId = wrapper.readInteger();
    this.respectTotal = wrapper.readInteger();
    return true;
  }
};
