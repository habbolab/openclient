var HandItemReceivedMessageParser = class {
  static {
    __name(this, "HandItemReceivedMessageParser");
  }
  giverUserId = -1;
  handItemType = 0;
  flush() {
    this.giverUserId = -1;
    this.handItemType = 0;
    return true;
  }
  parse(wrapper) {
    this.giverUserId = wrapper.readInteger();
    this.handItemType = wrapper.readInteger();
    return true;
  }
};
