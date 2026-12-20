var InClientLinkMessageParser = class {
  static {
    __name(this, "InClientLinkMessageParser");
  }
  link = null;
  flush() {
    this.link = null;
    return true;
  }
  parse(wrapper) {
    this.link = wrapper.readString();
    return true;
  }
};
