var WiredUiFurniMessageParser = class {
  static {
    __name(this, "WiredUiFurniMessageParser");
  }
  furniId = 0;
  flush() {
    this.furniId = 0;
    return true;
  }
  parse(wrapper) {
    this.furniId = wrapper.readInteger();
    return true;
  }
};
