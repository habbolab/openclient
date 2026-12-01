var InClientLinkMessageParser = class {
  static {
    __name(this, "InClientLinkMessageParser");
  }
  link = null;
  flush() {
    this.link = null;
    return true;
  }
  parse(e) {
    this.link = e.readString();
    return true;
  }
};
