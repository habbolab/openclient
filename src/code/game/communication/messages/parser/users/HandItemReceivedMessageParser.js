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
  parse(e) {
    this.giverUserId = e.readInteger();
    this.handItemType = e.readInteger();
    return true;
  }
};
