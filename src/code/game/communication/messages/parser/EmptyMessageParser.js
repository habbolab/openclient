var EmptyMessageParser = class {
  static {
    __name(this, "EmptyMessageParser");
  }
  flush() {
    return true;
  }
  parse(wrapper) {
    return true;
  }
};
